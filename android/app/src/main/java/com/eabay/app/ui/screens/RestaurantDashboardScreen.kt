package com.eabay.app.ui.screens

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.eabay.app.model.Order
import com.eabay.app.model.PaymentStatus
import com.eabay.app.model.Restaurant
import com.eabay.app.theme.*

@Composable
fun RestaurantDashboardScreen(
    restaurant: Restaurant,
    orders: List<Order>,
    onBack: () -> Unit = {},
    onVerifyPayment: (String) -> Unit,
    onRejectPayment: (String) -> Unit
) {
    var activeTab by remember { mutableStateOf("verification") }
    val context = LocalContext.current

    // Strict tenant isolation: only orders belonging to this restaurant
    val restaurantOrders = orders.filter { it.restaurantId == restaurant.id }
    val pendingPayments = restaurantOrders.filter {
        it.paymentStatus == PaymentStatus.PENDING_RESTAURANT_VERIFICATION ||
            it.paymentStatus == PaymentStatus.PROOF_SUBMITTED ||
            it.paymentStatus == PaymentStatus.PAYMENT_SUBMITTED
    }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(EabayBg),
        contentPadding = PaddingValues(16.dp)
    ) {
        // Restaurant Header
        item {
            Card(
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = EabaySurface),
                border = BorderStroke(1.dp, EabayBorder),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier.padding(14.dp).fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
                        IconButton(onClick = onBack) {
                            Icon(Icons.Default.ArrowBack, contentDescription = "Back", tint = EabayTextPrimary)
                        }
                        Column {
                            Text(restaurant.name, fontWeight = FontWeight.Black, fontSize = 17.sp, color = EabayTextPrimary)
                            Text("${restaurant.suburb}, ${restaurant.province} • Kitchen Terminal", fontSize = 11.sp, color = EabayTextSecondary)
                        }
                    }
                    Surface(color = EabayLightGreen, shape = RoundedCornerShape(8.dp)) {
                        Text(
                            if (restaurant.isOpen) "OPEN" else "UNDER REVIEW",
                            color = EabayGreen,
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Bold,
                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                        )
                    }
                }
            }
            Spacer(modifier = Modifier.height(12.dp))
        }

        // Tabs: Verification, Orders, Accounts
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                listOf(
                    "verification" to "Verification (${pendingPayments.size})",
                    "orders" to "Orders (${restaurantOrders.size})",
                    "accounts" to "Bank / Transfer"
                ).forEach { (id, label) ->
                    val isSelected = activeTab == id
                    Surface(
                        color = if (isSelected) EabayGreen else EabaySurface,
                        shape = RoundedCornerShape(10.dp),
                        border = BorderStroke(1.dp, if (isSelected) EabayGreen else EabayBorder),
                        modifier = Modifier.weight(1f)
                    ) {
                        TextButton(onClick = { activeTab = id }) {
                            Text(
                                label,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = if (isSelected) Color.White else EabayTextPrimary
                            )
                        }
                    }
                }
            }
            Spacer(modifier = Modifier.height(14.dp))
        }

        // TAB 1: PAYMENT VERIFICATION QUEUE
        if (activeTab == "verification") {
            item {
                Text("PAYMENT VERIFICATION QUEUE", fontWeight = FontWeight.Black, fontSize = 13.sp, color = EabayTextPrimary)
                Text("Verify direct transfer slips & references before kitchen preparation", fontSize = 11.sp, color = EabayTextSecondary)
                Spacer(modifier = Modifier.height(10.dp))
            }

            if (pendingPayments.isEmpty()) {
                item {
                    Card(
                        shape = RoundedCornerShape(12.dp),
                        colors = CardDefaults.cardColors(containerColor = EabaySurface),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(
                            "No pending payment verifications. All caught up!",
                            modifier = Modifier.padding(24.dp),
                            color = EabayTextSecondary,
                            fontSize = 12.sp
                        )
                    }
                }
            } else {
                items(pendingPayments) { order ->
                    Card(
                        shape = RoundedCornerShape(16.dp),
                        colors = CardDefaults.cardColors(containerColor = EabayLightAmber),
                        border = BorderStroke(1.dp, EabayGold),
                        modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp)
                    ) {
                        Column(modifier = Modifier.padding(14.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text("Order #${order.orderNumber}", fontWeight = FontWeight.Black, fontSize = 14.sp, color = EabayNavy)
                                Text("R ${String.format("%.2f", order.total)}", fontWeight = FontWeight.Black, fontSize = 14.sp, color = EabayGreen)
                            }

                            Spacer(modifier = Modifier.height(6.dp))
                            Text("Customer: ${order.customerName} (${order.customerPhone})", fontSize = 12.sp, color = EabayTextPrimary)
                            Text("Method: ${order.paymentMethod}", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = EabayTextPrimary)
                            Text("Reference: ${order.paymentReference}", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = EabayGreen)
                            if (!order.paymentProofUrl.isNullOrBlank()) {
                                Text("Receipt path: ${order.paymentProofUrl}", fontSize = 11.sp, color = EabayNavy)
                            }

                            Spacer(modifier = Modifier.height(10.dp))

                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Button(
                                    onClick = { onVerifyPayment(order.id) },
                                    colors = ButtonDefaults.buttonColors(containerColor = EabayGreen),
                                    shape = RoundedCornerShape(8.dp),
                                    modifier = Modifier.weight(1f)
                                ) {
                                    Text("VERIFY", fontSize = 11.sp, fontWeight = FontWeight.Black, color = Color.White)
                                }

                                OutlinedButton(
                                    onClick = { onRejectPayment(order.id) },
                                    shape = RoundedCornerShape(8.dp)
                                ) {
                                    Text("REJECT", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = EabayCrimson)
                                }

                                Button(
                                    onClick = {
                                        val cleanPhone = order.customerPhone.replace("[^0-9]".toRegex(), "")
                                        val msg = "Hello ${order.customerName}, this is ${restaurant.name} regarding order #${order.orderNumber}. Could you please send a clear photo of your payment receipt?"
                                        val intent = Intent(Intent.ACTION_VIEW, Uri.parse("https://wa.me/$cleanPhone?text=${Uri.encode(msg)}"))
                                        context.startActivity(intent)
                                    },
                                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF25D366)),
                                    shape = RoundedCornerShape(8.dp)
                                ) {
                                    Text("WhatsApp", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color.White)
                                }
                            }
                        }
                    }
                }
            }
        }

        // TAB 2: KITCHEN ORDERS
        if (activeTab == "orders") {
            item {
                Text("KITCHEN ORDER QUEUE", fontWeight = FontWeight.Black, fontSize = 13.sp, color = EabayTextPrimary)
                Spacer(modifier = Modifier.height(10.dp))
            }
            if (restaurantOrders.isEmpty()) {
                item {
                    Card(
                        shape = RoundedCornerShape(12.dp),
                        colors = CardDefaults.cardColors(containerColor = EabaySurface),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text("No orders for this kitchen yet.", modifier = Modifier.padding(24.dp), color = EabayTextSecondary, fontSize = 12.sp)
                    }
                }
            } else {
                items(restaurantOrders) { order ->
                    Card(
                        shape = RoundedCornerShape(14.dp),
                        colors = CardDefaults.cardColors(containerColor = EabaySurface),
                        border = BorderStroke(1.dp, EabayBorder),
                        modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp)
                    ) {
                        Column(modifier = Modifier.padding(14.dp)) {
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                Text("Order #${order.orderNumber}", fontWeight = FontWeight.Black, fontSize = 14.sp, color = EabayNavy)
                                Text(order.status.name.replace("_", " "), fontWeight = FontWeight.Bold, fontSize = 11.sp, color = EabayGreen)
                            }
                            Spacer(modifier = Modifier.height(4.dp))
                            Text("${order.customerName} • ${order.customerAddress}", fontSize = 12.sp, color = EabayTextSecondary)
                            Text("Total: R ${String.format("%.2f", order.total)} (${order.paymentStatus.name.replace("_", " ")})", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                }
            }
        }

        // TAB 3: DIRECT PAYMENT ACCOUNTS SETUP
        if (activeTab == "accounts") {
            item {
                Text("RESTAURANT PAYMENT CONFIGURATION", fontWeight = FontWeight.Black, fontSize = 13.sp, color = EabayTextPrimary)
                Text("Customers pay directly into your verified bank or mobile money accounts during pre-launch.", fontSize = 11.sp, color = EabayTextSecondary)
                Spacer(modifier = Modifier.height(10.dp))

                Card(
                    shape = RoundedCornerShape(14.dp),
                    colors = CardDefaults.cardColors(containerColor = EabaySurface),
                    border = BorderStroke(1.dp, EabayBorder),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Text("Account Holder: ${restaurant.paymentAccounts.bankAccountName ?: restaurant.name}", fontWeight = FontWeight.Bold, fontSize = 12.sp)
                        Spacer(modifier = Modifier.height(4.dp))
                        Text("Bank: ${restaurant.paymentAccounts.bankName ?: "Not configured"}", fontSize = 12.sp)
                        Text("Account Number: ${restaurant.paymentAccounts.bankAccountNumber ?: "Not configured"}", fontSize = 12.sp)
                        Text("Branch Code: ${restaurant.paymentAccounts.bankBranchCode ?: "-"}", fontSize = 12.sp)
                        Spacer(modifier = Modifier.height(6.dp))
                        Text("WhatsApp Slip Confirmation: ${restaurant.whatsappNumber}", fontSize = 12.sp, color = EabayGreen, fontWeight = FontWeight.Bold)
                        Text("Cash on Delivery: ${if (restaurant.paymentAccounts.cashEnabled) "Enabled" else "Disabled"}", fontSize = 12.sp)
                    }
                }
            }
        }
    }
}
