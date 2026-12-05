package com.eabay.app.ui.screens

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.Call
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.PinDrop
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.eabay.app.model.Order
import com.eabay.app.model.OrderStatus
import com.eabay.app.theme.*

@Composable
fun OrderTrackingScreen(
    order: Order,
    onBack: () -> Unit
) {
    val context = LocalContext.current

    val milestones = listOf(
        "Order Placed" to "Your order has been recorded",
        "Payment Verification" to "Restaurant is confirming payment reference",
        "Kitchen Preparing" to "Food is sizzling on the stove",
        "Ready for Pickup" to "Packed in thermal courier bag",
        "Driver En Route" to "Sipho is delivering to your address",
        "Delivered" to "Enjoy your authentic Habesha meal!"
    )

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
                    Text("Live Order Tracking", fontWeight = FontWeight.Black, fontSize = 18.sp, color = EabayTextPrimary)
                    Text("Order #${order.orderNumber}", fontSize = 12.sp, color = EabayGreen, fontWeight = FontWeight.Bold)
                }
            }
            Spacer(modifier = Modifier.height(14.dp))
        }

        // ETA Card & Delivery PIN
        item {
            Card(
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = EabayNavy),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Text("ESTIMATED ARRIVAL", color = EabayGold, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                            Text(order.estimatedTimeMinutes, color = Color.White, fontSize = 24.sp, fontWeight = FontWeight.Black)
                        }
                        Surface(
                            color = Color.White.copy(alpha = 0.15f),
                            shape = RoundedCornerShape(10.dp)
                        ) {
                            Column(modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                                Text("DELIVERY PIN", color = Color.White.copy(alpha = 0.7f), fontSize = 9.sp, fontWeight = FontWeight.Bold)
                                Text(order.deliveryPin, color = EabayGold, fontSize = 16.sp, fontWeight = FontWeight.Black)
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(12.dp))
                    Text("Delivering from: ${order.restaurantName}", color = Color.White.copy(alpha = 0.9f), fontSize = 12.sp)
                    Text("Destination: ${order.customerAddress}", color = Color.White.copy(alpha = 0.7f), fontSize = 11.sp)
                }
            }
            Spacer(modifier = Modifier.height(16.dp))
        }

        // Milestones Timeline
        item {
            Card(
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = EabaySurface),
                border = androidx.compose.foundation.BorderStroke(1.dp, EabayBorder),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text("ORDER PROGRESS", fontWeight = FontWeight.Black, fontSize = 12.sp, color = EabayTextPrimary)
                    Spacer(modifier = Modifier.height(12.dp))

                    milestones.forEachIndexed { idx, (title, desc) ->
                        Row(modifier = Modifier.padding(vertical = 6.dp), verticalAlignment = Alignment.Top) {
                            Box(
                                modifier = Modifier
                                    .size(24.dp)
                                    .clip(CircleShape)
                                    .background(if (idx <= 2) EabayGreen else EabayBorder),
                                contentAlignment = Alignment.Center
                            ) {
                                if (idx <= 2) {
                                    Icon(Icons.Default.Check, contentDescription = null, tint = Color.White, modifier = Modifier.size(14.dp))
                                } else {
                                    Text("${idx + 1}", fontSize = 11.sp, color = EabayTextSecondary)
                                }
                            }
                            Spacer(modifier = Modifier.width(12.dp))
                            Column {
                                Text(title, fontWeight = FontWeight.Bold, fontSize = 13.sp, color = if (idx <= 2) EabayTextPrimary else EabayTextSecondary)
                                Text(desc, fontSize = 11.sp, color = EabayTextSecondary)
                            }
                        }
                    }
                }
            }
            Spacer(modifier = Modifier.height(16.dp))
        }

        // Driver / Rider Card
        item {
            Card(
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = EabaySurface),
                border = androidx.compose.foundation.BorderStroke(1.dp, EabayBorder),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier.padding(14.dp).fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text("Assigned Driver", fontSize = 10.sp, color = EabayTextSecondary, fontWeight = FontWeight.Bold)
                        Text("Sipho M. (Honda ACE 125)", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = EabayTextPrimary)
                        Text("Rating: 4.9 ★ • 820 Deliveries", fontSize = 11.sp, color = EabayGreen)
                    }

                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Button(
                            onClick = {
                                val intent = Intent(Intent.ACTION_VIEW, Uri.parse("https://wa.me/27732154120?text=Hello%20Sipho,%20regarding%20EABAY%20order%20#${order.orderNumber}"))
                                context.startActivity(intent)
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF25D366)),
                            shape = RoundedCornerShape(8.dp),
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 6.dp)
                        ) {
                            Text("WhatsApp", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color.White)
                        }

                        OutlinedButton(
                            onClick = {
                                val intent = Intent(Intent.ACTION_DIAL, Uri.parse("tel:+27732154120"))
                                context.startActivity(intent)
                            },
                            shape = RoundedCornerShape(8.dp),
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 6.dp)
                        ) {
                            Icon(Icons.Default.Call, contentDescription = null, tint = EabayNavy, modifier = Modifier.size(14.dp))
                        }
                    }
                }
            }
        }
    }
}
