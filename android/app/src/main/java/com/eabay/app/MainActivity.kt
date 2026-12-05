package com.eabay.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import com.eabay.app.data.SeedData
import com.eabay.app.model.*
import com.eabay.app.navigation.Screen
import com.eabay.app.theme.EabayTheme
import com.eabay.app.ui.components.EabayBottomBar
import com.eabay.app.ui.screens.*

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            EabayTheme {
                EabayAppMain()
            }
        }
    }
}

@Composable
fun EabayAppMain() {
    var currentRoute by remember { mutableStateOf(Screen.Home.route) }
    var selectedRestaurantId by remember { mutableStateOf<String?>(null) }
    var selectedOrderId by remember { mutableStateOf<String?>(null) }

    val restaurants = remember { mutableStateListOf(*SeedData.restaurants.toTypedArray()) }
    val orders = remember { mutableStateListOf(*SeedData.sampleOrders.toTypedArray()) }
    val cartItems = remember { mutableStateListOf<CartItem>() }

    val activeRestaurant = restaurants.find { it.id == selectedRestaurantId }
    val activeOrder = orders.find { it.id == selectedOrderId } ?: orders.firstOrNull()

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
                Screen.Home.route -> {
                    HomeScreen(
                        restaurants = restaurants,
                        onSelectRestaurant = { restId ->
                            selectedRestaurantId = restId
                            currentRoute = Screen.RestaurantDetail.route
                        },
                        onNavigateService = { service ->
                            when (service) {
                                "food" -> currentRoute = Screen.Home.route
                                "shop", "groceries" -> currentRoute = Screen.Search.route
                                "send package" -> currentRoute = Screen.Account.route
                                "jobs" -> currentRoute = Screen.Account.route
                                "printing" -> currentRoute = Screen.Account.route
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
                                val existing = cartItems.find { it.menuItem.id == item.id }
                                if (existing != null) {
                                    existing.quantity += 1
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
                    CartCheckoutScreen(
                        cartItems = cartItems,
                        restaurant = activeRestaurant ?: restaurants.first(),
                        onBack = { currentRoute = Screen.Home.route },
                        onPlaceOrder = { newOrder ->
                            orders.add(0, newOrder)
                            cartItems.clear()
                            selectedOrderId = newOrder.id
                            currentRoute = Screen.OrderTracking.route
                        }
                    )
                }

                Screen.OrderTracking.route -> {
                    if (activeOrder != null) {
                        OrderTrackingScreen(
                            order = activeOrder,
                            onBack = { currentRoute = Screen.Home.route }
                        )
                    } else {
                        currentRoute = Screen.Home.route
                    }
                }

                Screen.Orders.route -> {
                    if (activeOrder != null) {
                        OrderTrackingScreen(
                            order = activeOrder,
                            onBack = { currentRoute = Screen.Home.route }
                        )
                    } else {
                        HomeScreen(
                            restaurants = restaurants,
                            onSelectRestaurant = { restId ->
                                selectedRestaurantId = restId
                                currentRoute = Screen.RestaurantDetail.route
                            },
                            onNavigateService = {}
                        )
                    }
                }

                Screen.RestaurantDashboard.route -> {
                    RestaurantDashboardScreen(
                        restaurant = restaurants.first(),
                        orders = orders,
                        onVerifyPayment = { orderId ->
                            val ord = orders.find { it.id == orderId }
                            if (ord != null) {
                                val idx = orders.indexOf(ord)
                                orders[idx] = ord.copy(
                                    paymentStatus = PaymentStatus.PAYMENT_VERIFIED,
                                    status = OrderStatus.PREPARING
                                )
                            }
                        },
                        onRejectPayment = { orderId ->
                            val ord = orders.find { it.id == orderId }
                            if (ord != null) {
                                val idx = orders.indexOf(ord)
                                orders[idx] = ord.copy(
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
                        onBack = { currentRoute = Screen.Account.route }
                    )
                }

                Screen.Account.route -> {
                    AccountScreen(
                        onNavigate = { route -> currentRoute = route }
                    )
                }

                Screen.RegisterRestaurant.route -> {
                    RegisterRestaurantScreen(
                        onBack = { currentRoute = Screen.Account.route },
                        onSubmit = { currentRoute = Screen.Home.route }
                    )
                }

                else -> {
                    HomeScreen(
                        restaurants = restaurants,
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
