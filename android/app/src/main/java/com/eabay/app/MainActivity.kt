package com.eabay.app

import android.Manifest
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.core.content.ContextCompat
import com.eabay.app.data.EabayApiClient
import com.eabay.app.data.SeedData
import com.eabay.app.model.*
import com.eabay.app.navigation.Screen
import com.eabay.app.theme.EabayTheme
import com.eabay.app.ui.components.EabayBottomBar
import com.eabay.app.ui.screens.*

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val deepLinkOrderId = intent?.data?.lastPathSegment
        setContent {
            EabayTheme {
                EabayAppMain(initialOrderId = deepLinkOrderId)
            }
        }
    }
}

@Composable
fun EabayAppMain(initialOrderId: String? = null) {
    val context = LocalContext.current
    var currentRoute by remember {
        mutableStateOf(if (!initialOrderId.isNullOrBlank()) Screen.OrderTracking.route else Screen.Home.route)
    }
    var selectedRestaurantId by remember { mutableStateOf<String?>(null) }
    var selectedOrderId by remember { mutableStateOf<String?>(initialOrderId) }
    var session by remember { mutableStateOf<UserSession?>(null) }
    var isBackendConnected by remember { mutableStateOf(false) }

    val restaurants = remember { mutableStateListOf(*SeedData.restaurants.toTypedArray()) }
    val orders = remember { mutableStateListOf(*SeedData.sampleOrders.toTypedArray()) }
    val cartItems = remember { mutableStateListOf<CartItem>() }

    // Request runtime notification/location permissions cleanly on Android 13+
    val permissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestMultiplePermissions()
    ) { }

    LaunchedEffect(Unit) {
        val needed = mutableListOf<String>()
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) {
            needed.add(Manifest.permission.POST_NOTIFICATIONS)
        }
        if (ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_COARSE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
            needed.add(Manifest.permission.ACCESS_COARSE_LOCATION)
        }
        if (needed.isNotEmpty()) {
            permissionLauncher.launch(needed.toTypedArray())
        }
        isBackendConnected = EabayApiClient.checkBackendHealth()
    }

    val activeRestaurant = restaurants.find { it.id == selectedRestaurantId }
    val activeOrder = orders.find { it.id == selectedOrderId || it.orderNumber == selectedOrderId } ?: orders.firstOrNull()

    Scaffold(
        bottomBar = {
            if (currentRoute in listOf(Screen.Home.route, Screen.Search.route, Screen.Orders.route, Screen.Cart.route, Screen.Account.route)) {
                EabayBottomBar(
                    currentRoute = currentRoute,
                    cartCount = cartItems.sumOf { it.quantity },
                    onNavigate = { route ->
                        currentRoute = route
                    }
                )
            }
        }
    ) { innerPadding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
        ) {
            when (currentRoute) {
                Screen.Home.route, Screen.Search.route -> {
                    HomeScreen(
                        restaurants = restaurants,
                        deliveryAddress = session?.defaultAddress ?: "120 Oxford Rd, Rosebank, Johannesburg",
                        isBackendConnected = isBackendConnected,
                        onSelectRestaurant = { restId ->
                            selectedRestaurantId = restId
                            currentRoute = Screen.RestaurantDetail.route
                        },
                        onNavigateService = { service ->
                            when (service) {
                                "food" -> currentRoute = Screen.Home.route
                                "shop", "groceries" -> currentRoute = Screen.Search.route
                                "send package" -> currentRoute = Screen.SendPackage.route
                                "jobs" -> currentRoute = Screen.Jobs.route
                                "printing" -> currentRoute = Screen.Printing.route
                                "account" -> currentRoute = Screen.Account.route
                            }
                        }
                    )
                }

                Screen.RestaurantDetail.route -> {
                    if (activeRestaurant != null) {
                        RestaurantDetailScreen(
                            restaurant = activeRestaurant,
                            onBack = { currentRoute = Screen.Home.route },
                            onAddToCart = { item, rest ->
                                val existingIdx = cartItems.indexOfFirst { it.menuItem.id == item.id }
                                if (existingIdx >= 0) {
                                    val existing = cartItems[existingIdx]
                                    cartItems[existingIdx] = existing.copy(quantity = existing.quantity + 1)
                                } else {
                                    cartItems.add(CartItem(menuItem = item, restaurantId = rest.id, restaurantName = rest.name, quantity = 1))
                                }
                            },
                            onOpenCart = { currentRoute = Screen.Cart.route }
                        )
                    } else {
                        currentRoute = Screen.Home.route
                    }
                }

                Screen.Cart.route -> {
                    val cartRest = cartItems.firstOrNull()?.restaurantId?.let { id -> restaurants.find { it.id == id } }
                        ?: activeRestaurant
                    CartCheckoutScreen(
                        cartItems = cartItems,
                        restaurant = cartRest,
                        session = session,
                        onBack = { currentRoute = Screen.Home.route },
                        onGoToAccount = { currentRoute = Screen.Account.route },
                        onPlaceOrder = { newOrder ->
                            orders.add(0, newOrder)
                            cartItems.clear()
                            selectedOrderId = newOrder.id
                            currentRoute = Screen.OrderTracking.route
                        }
                    )
                }

                Screen.OrderTracking.route, Screen.Orders.route -> {
                    if (activeOrder != null) {
                        OrderTrackingScreen(
                            order = activeOrder,
                            onBack = { currentRoute = Screen.Home.route }
                        )
                    } else {
                        PortalModuleScreen(
                            title = "No Active Orders",
                            subtitle = "Your recent orders will appear here",
                            details = "Browse restaurants or marketplace shops on Home to place your first order.",
                            onBack = { currentRoute = Screen.Home.route }
                        )
                    }
                }

                Screen.RestaurantDashboard.route -> {
                    RestaurantDashboardScreen(
                        restaurant = activeRestaurant ?: restaurants.first(),
                        orders = orders,
                        onBack = { currentRoute = Screen.Account.route },
                        onVerifyPayment = { orderId ->
                            val idx = orders.indexOfFirst { it.id == orderId }
                            if (idx >= 0) {
                                orders[idx] = orders[idx].copy(
                                    paymentStatus = PaymentStatus.PAYMENT_VERIFIED,
                                    status = OrderStatus.PREPARING
                                )
                            }
                        },
                        onRejectPayment = { orderId ->
                            val idx = orders.indexOfFirst { it.id == orderId }
                            if (idx >= 0) {
                                orders[idx] = orders[idx].copy(
                                    paymentStatus = PaymentStatus.PAYMENT_REJECTED,
                                    status = OrderStatus.CANCELLED
                                )
                            }
                        }
                    )
                }

                Screen.RiderDashboard.route -> {
                    RiderDashboardScreen(
                        orders = orders,
                        riderName = session?.displayName ?: "EABAY Courier",
                        onConfirmDelivery = { orderId ->
                            val idx = orders.indexOfFirst { it.id == orderId }
                            if (idx >= 0) {
                                orders[idx] = orders[idx].copy(status = OrderStatus.DELIVERED)
                            }
                        },
                        onBack = { currentRoute = Screen.Account.route }
                    )
                }

                Screen.Account.route -> {
                    AccountScreen(
                        session = session,
                        onSessionChange = { session = it },
                        onNavigate = { route -> currentRoute = route }
                    )
                }

                Screen.RegisterRestaurant.route -> {
                    RegisterRestaurantScreen(
                        onBack = { currentRoute = Screen.Account.route },
                        onSubmit = { submittedRestaurant ->
                            restaurants.add(0, submittedRestaurant)
                            currentRoute = Screen.Account.route
                        }
                    )
                }

                Screen.SellerDashboard.route -> {
                    PortalModuleScreen(
                        title = "Seller Marketplace Portal",
                        subtitle = "Manage products, inventory & direct transfer orders",
                        details = if (session == null) {
                            "Sign in on the Account tab with an approved Seller account to manage shop listings and confirm customer transfers."
                        } else {
                            "Signed in as ${session!!.email}. Seller storefront onboarding and KYC document verification can be completed on the EABAY web portal."
                        },
                        onBack = { currentRoute = Screen.Account.route }
                    )
                }

                Screen.AdminDashboard.route -> {
                    PortalModuleScreen(
                        title = "Admin Master HQ",
                        subtitle = "Role-gated platform oversight",
                        details = "Administrator approvals, KYC document review, and audit logs require verified Admin custom claims on the EABAY web console.",
                        onBack = { currentRoute = Screen.Account.route }
                    )
                }

                Screen.RegisterRider.route -> {
                    PortalModuleScreen(
                        title = "Register as Delivery Rider",
                        subtitle = "Independent Courier Network",
                        details = "Sign in on Account first, then submit your driver's license, vehicle registration, and banking details on EABAY to undergo verification.",
                        onBack = { currentRoute = Screen.Account.route }
                    )
                }

                Screen.RegisterSeller.route -> {
                    PortalModuleScreen(
                        title = "Register as Shop / Seller",
                        subtitle = "Spices, Groceries, Fashion & Retail",
                        details = "Partner shops are verified by EABAY Admin before going live. Direct Bank Transfer, Mobile Money, and Cash on Delivery are enabled for pre-launch.",
                        onBack = { currentRoute = Screen.Account.route }
                    )
                }

                Screen.SendPackage.route, Screen.Printing.route, Screen.Jobs.route -> {
                    PortalModuleScreen(
                        title = currentRoute.replace("_", " ").uppercase(),
                        subtitle = "EABAY Super-App Service",
                        details = "This service syncs directly with your authenticated EABAY account on the web platform and WhatsApp dispatch desk (+27 73 215 4120).",
                        onBack = { currentRoute = Screen.Home.route }
                    )
                }

                else -> {
                    HomeScreen(
                        restaurants = restaurants,
                        deliveryAddress = session?.defaultAddress ?: "120 Oxford Rd, Rosebank, Johannesburg",
                        isBackendConnected = isBackendConnected,
                        onSelectRestaurant = { restId ->
                            selectedRestaurantId = restId
                            currentRoute = Screen.RestaurantDetail.route
                        },
                        onNavigateService = {}
                    )
                }
            }
        }
    }
}
