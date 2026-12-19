package com.eabay.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.Check
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.eabay.app.model.Order
import com.eabay.app.model.OrderStatus
import com.eabay.app.theme.*

@Composable
fun RiderDashboardScreen(
    orders: List<Order>,
    riderName: String = "Active EABAY Courier",
    onConfirmDelivery: (String) -> Unit = {},
    onBack: () -> Unit
) {
    var isOnline by remember { mutableStateOf(true) }
    var pinDialogOrder by remember { mutableStateOf<Order?>(null) }
    var pinInput by remember { mutableStateOf("") }
    var pinError by remember { mutableStateOf<String?>(null) }

    val activeDeliveries = orders.filter {
        it.status != OrderStatus.DELIVERED && it.status != OrderStatus.CANCELLED
    }
    val completedCount = orders.count { it.status == OrderStatus.DELIVERED }
    val todayEarnings = orders
        .filter { it.status == OrderStatus.DELIVERED }
        .sumOf { it.deliveryFee + it.tip }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(EabayBg),
        contentPadding = PaddingValues(16.dp)
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically
            ) {
                IconButton(onClick = onBack) {
                    Icon(Icons.Default.ArrowBack, contentDescription = "Back", tint = EabayTextPrimary)
                }
                Column {
                    Text("Rider Delivery Terminal", fontWeight = FontWeight.Black, fontSize = 18.sp, color = EabayTextPrimary)
                    Text(riderName, fontSize = 11.sp, color = EabayTextSecondary)
                }
            }
            Spacer(modifier = Modifier.height(14.dp))
        }

        // Online / Offline Switcher
        item {
            Card(
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = if (isOnline) EabayLightGreen else EabaySurface),
                border = BorderStroke(1.dp, if (isOnline) EabayGreen else EabayBorder),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier.padding(16.dp).fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            if (isOnline) "READY FOR TRIPS" else "OFFLINE",
                            fontWeight = FontWeight.Black,
                            fontSize = 14.sp,
                            color = if (isOnline) EabayGreen else EabayTextSecondary
                        )
                        Text(
                            if (isOnline) "You are receiving nearby delivery requests" else "Switch on to accept dispatch jobs",
                            fontSize = 11.sp,
                            color = EabayTextSecondary
                        )
                    }
                    Switch(
                        checked = isOnline,
                        onCheckedChange = { isOnline = it },
                        colors = SwitchDefaults.colors(checkedThumbColor = EabayGreen)
                    )
                }
            }
            Spacer(modifier = Modifier.height(14.dp))
        }

        // Earnings Summary
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Card(
                    shape = RoundedCornerShape(12.dp),
                    colors = CardDefaults.cardColors(containerColor = EabaySurface),
                    border = BorderStroke(1.dp, EabayBorder),
                    modifier = Modifier.weight(1f)
                ) {
                    Column(modifier = Modifier.padding(12.dp)) {
                        Text("Delivered Earnings", fontSize = 11.sp, color = EabayTextSecondary)
                        Text("R ${String.format("%.2f", todayEarnings)}", fontWeight = FontWeight.Black, fontSize = 18.sp, color = EabayGreen)
                        Text("$completedCount Completed", fontSize = 10.sp, color = EabayTextSecondary)
                    }
                }

                Card(
                    shape = RoundedCornerShape(12.dp),
                    colors = CardDefaults.cardColors(containerColor = EabaySurface),
                    border = BorderStroke(1.dp, EabayBorder),
                    modifier = Modifier.weight(1f)
                ) {
                    Column(modifier = Modifier.padding(12.dp)) {
                        Text("Active Queue", fontSize = 11.sp, color = EabayTextSecondary)
                        Text("${activeDeliveries.size}", fontWeight = FontWeight.Black, fontSize = 18.sp, color = EabayNavy)
                        Text(if (isOnline) "Dispatch active" else "Dispatch paused", fontSize = 10.sp, color = EabayTextSecondary)
                    }
                }
            }
            Spacer(modifier = Modifier.height(16.dp))
            Text("ACTIVE DELIVERY JOBS", fontWeight = FontWeight.Black, fontSize = 13.sp, color = EabayTextPrimary)
            Spacer(modifier = Modifier.height(8.dp))
        }

        if (activeDeliveries.isEmpty()) {
            item {
                Card(
                    shape = RoundedCornerShape(14.dp),
                    colors = CardDefaults.cardColors(containerColor = EabaySurface),
                    border = BorderStroke(1.dp, EabayBorder),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        "No active delivery dispatches assigned right now.",
                        modifier = Modifier.padding(20.dp),
                        fontSize = 12.sp,
                        color = EabayTextSecondary
                    )
                }
            }
        } else {
            items(activeDeliveries) { order ->
                Card(
                    shape = RoundedCornerShape(16.dp),
                    colors = CardDefaults.cardColors(containerColor = EabaySurface),
                    border = BorderStroke(1.dp, EabayBorder),
                    modifier = Modifier.fillMaxWidth().padding(vertical = 5.dp)
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text("Order #${order.orderNumber}", fontWeight = FontWeight.Black, fontSize = 13.sp, color = EabayNavy)
                            Text("Fee: R ${String.format("%.2f", order.deliveryFee)}", fontWeight = FontWeight.Bold, fontSize = 12.sp, color = EabayGreen)
                        }
                        Spacer(modifier = Modifier.height(8.dp))
                        Text("1. PICKUP: ${order.restaurantName}", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        Text("2. DROPOFF: ${order.customerName} (${order.customerAddress})", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        Spacer(modifier = Modifier.height(12.dp))

                        Button(
                            onClick = {
                                pinDialogOrder = order
                                pinInput = ""
                                pinError = null
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = EabayGreen),
                            shape = RoundedCornerShape(10.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Icon(Icons.Default.Check, contentDescription = null, tint = Color.White)
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("VERIFY PIN & MARK DELIVERED", fontWeight = FontWeight.Black, fontSize = 12.sp)
                        }
                    }
                }
            }
        }
    }

    pinDialogOrder?.let { targetOrder ->
        AlertDialog(
            onDismissRequest = { pinDialogOrder = null },
            title = { Text("Confirm Delivery PIN", fontWeight = FontWeight.Black) },
            text = {
                Column {
                    Text(
                        "Ask ${targetOrder.customerName} for the 4-digit delivery PIN shown on their Order Tracking screen.",
                        fontSize = 12.sp,
                        color = EabayTextSecondary
                    )
                    Spacer(modifier = Modifier.height(10.dp))
                    OutlinedTextField(
                        value = pinInput,
                        onValueChange = { pinInput = it.filter { ch -> ch.isDigit() }.take(6) },
                        label = { Text("Customer Delivery PIN") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    if (pinError != null) {
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(pinError!!, color = EabayCrimson, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                    }
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        if (pinInput.trim() == targetOrder.deliveryPin.trim()) {
                            onConfirmDelivery(targetOrder.id)
                            pinDialogOrder = null
                        } else {
                            pinError = "Incorrect delivery PIN. Please verify with the customer."
                        }
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = EabayGreen)
                ) {
                    Text("CONFIRM", fontWeight = FontWeight.Bold, color = Color.White)
                }
            },
            dismissButton = {
                TextButton(onClick = { pinDialogOrder = null }) {
                    Text("CANCEL")
                }
            }
        )
    }
}
