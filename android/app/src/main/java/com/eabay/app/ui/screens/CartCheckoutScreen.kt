package com.eabay.app.ui.screens

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.CreditCard
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.eabay.app.model.*
import com.eabay.app.theme.*

@Composable
fun CartCheckoutScreen(
    cartItems: List<CartItem>,
    restaurant: Restaurant?,
    onBack: () -> Unit,
    onPlaceOrder: (Order) -> Unit
) {
    var selectedPaymentMethod by remember { mutableStateOf("Shop2Shop Terminal") }
    var paymentReference by remember { mutableStateOf("") }
    var hasCustomerPaid by remember { mutableStateOf(false) }
    val context = LocalContext.current

    val subtotal = cartItems.sumOf { it.menuItem.price * it.quantity }
    val deliveryFee = restaurant?.deliveryFee ?: 25.0
    val total = subtotal + deliveryFee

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
                Text("Checkout & Payment", fontWeight = FontWeight.Black, fontSize = 18.sp, color = EabayTextPrimary)
            }
            Spacer(modifier = Modifier.height(12.dp))
        }

        // Cart Items List
        items(cartItems) { item ->
            Card(
                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                shape = RoundedCornerShape(12.dp),
                colors = CardDefaults.cardColors(containerColor = EabaySurface),
                border = androidx.compose.foundation.BorderStroke(1.dp, EabayBorder)
            ) {
                Row(
                    modifier = Modifier.padding(12.dp).fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text("${item.quantity}x ${item.menuItem.name}", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = EabayTextPrimary)
                        Text("R ${String.format("%.2f", item.menuItem.price * item.quantity)}", fontSize = 12.sp, color = EabayGreen, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }

        // Payment Method Selection
        item {
            Spacer(modifier = Modifier.height(16.dp))
            Text("CHOOSE PAYMENT METHOD", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = EabayTextPrimary)
            Spacer(modifier = Modifier.height(8.dp))

            listOf("Shop2Shop Terminal", "Kazang Terminal", "Bank Transfer (EFT)", "Cash on Delivery").forEach { method ->
                Surface(
                    color = if (selectedPaymentMethod == method) EabayLightGreen else EabaySurface,
                    shape = RoundedCornerShape(12.dp),
                    border = androidx.compose.foundation.BorderStroke(
                        1.dp,
                        if (selectedPaymentMethod == method) EabayGreen else EabayBorder
                    ),
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 4.dp)
                ) {
                    Row(
                        modifier = Modifier.padding(12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(method, fontWeight = FontWeight.Bold, fontSize = 13.sp, color = EabayTextPrimary)
                        RadioButton(
                            selected = selectedPaymentMethod == method,
                            onClick = { selectedPaymentMethod = method },
                            colors = RadioButtonDefaults.colors(selectedColor = EabayGreen)
                        )
                    }
                }
            }
        }

        // Restaurant-Specific Account Details Box
        item {
            restaurant?.paymentAccounts?.let { acc ->
                Spacer(modifier = Modifier.height(12.dp))
                Card(
                    shape = RoundedCornerShape(14.dp),
                    colors = CardDefaults.cardColors(containerColor = EabayLightAmber),
                    border = androidx.compose.foundation.BorderStroke(1.dp, EabayGold),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Text("RESTAURANT PAYMENT DETAILS", fontWeight = FontWeight.Black, fontSize = 11.sp, color = Color(0xFF7A5900))
                        Text(restaurant.name, fontWeight = FontWeight.Bold, fontSize = 13.sp, color = EabayTextPrimary)
                        Spacer(modifier = Modifier.height(6.dp))

                        when (selectedPaymentMethod) {
                            "Shop2Shop Terminal" -> {
                                Text("Merchant Code: ${acc.shop2shopMerchantCode ?: "DEMO-S2S-001"}", fontWeight = FontWeight.Bold, fontSize = 12.sp)
                                Text("Pay at any Shop2Shop till or spaza terminal.", fontSize = 11.sp, color = EabayTextSecondary)
                            }
                            "Kazang Terminal" -> {
                                Text("Kazang Code: ${acc.kazangCode ?: "DEMO-KAZ-001"}", fontWeight = FontWeight.Bold, fontSize = 12.sp)
                                Text("Pay merchant code at any Kazang retailer.", fontSize = 11.sp, color = EabayTextSecondary)
                            }
                            "Bank Transfer (EFT)" -> {
                                Text("Bank: ${acc.bankName ?: "FNB"}", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                                Text("Account: ${acc.bankAccountNumber ?: "62849102847"}", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                                Text("Branch Code: ${acc.bankBranchCode ?: "250655"}", fontSize = 12.sp)
                            }
                            else -> {
                                Text("Pay cash to courier upon food arrival.", fontSize = 11.sp, color = EabayTextSecondary)
                            }
                        }
                    }
                }
            }
        }

        // "I Have Paid" & Reference Input
        item {
            Spacer(modifier = Modifier.height(14.dp))
            OutlinedTextField(
                value = paymentReference,
                onValueChange = { paymentReference = it },
                label = { Text("Payment Reference / Till Slip #") },
                placeholder = { Text("e.g. S2S-98412") },
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(12.dp)
            )

            Spacer(modifier = Modifier.height(10.dp))

            Button(
                onClick = { hasCustomerPaid = true },
                colors = ButtonDefaults.buttonColors(
                    containerColor = if (hasCustomerPaid) Color(0xFF008C57) else EabayGreen
                ),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Icon(Icons.Default.Check, contentDescription = null, tint = Color.White)
                Spacer(modifier = Modifier.width(6.dp))
                Text(if (hasCustomerPaid) "PAYMENT MARKED AS COMPLETED" else "I HAVE PAID", fontWeight = FontWeight.Black)
            }

            Spacer(modifier = Modifier.height(16.dp))

            // Order Pricing Summary
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(EabaySurface, RoundedCornerShape(12.dp))
                    .padding(14.dp)
            ) {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Subtotal", color = EabayTextSecondary, fontSize = 12.sp)
                    Text("R ${String.format("%.2f", subtotal)}", fontWeight = FontWeight.Bold, fontSize = 12.sp)
                }
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Delivery Fee", color = EabayTextSecondary, fontSize = 12.sp)
                    Text("R ${String.format("%.2f", deliveryFee)}", fontWeight = FontWeight.Bold, fontSize = 12.sp)
                }
                Divider(modifier = Modifier.padding(vertical = 8.dp), color = EabayBorder)
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Total (ZAR)", fontWeight = FontWeight.Black, fontSize = 14.sp)
                    Text("R ${String.format("%.2f", total)}", fontWeight = FontWeight.Black, fontSize = 16.sp, color = EabayGreen)
                }
            }

            Spacer(modifier = Modifier.height(16.dp))

            // Final Submit Button
            Button(
                onClick = {
                    val newOrder = Order(
                        id = "ord-${System.currentTimeMillis()}",
                        orderNumber = "ETO-2026-${(1000..9999).random()}",
                        restaurantId = restaurant?.id ?: "rest-1",
                        restaurantName = restaurant?.name ?: "Addis Habesha Kitchen",
                        restaurantWhatsapp = restaurant?.whatsappNumber ?: "+27732154120",
                        customerName = "Dawit Bekele",
                        customerPhone = "+27 82 000 0000",
                        customerAddress = "120 Oxford Rd, Rosebank, Johannesburg",
                        items = cartItems,
                        subtotal = subtotal,
                        deliveryFee = deliveryFee,
                        tip = 0.0,
                        total = total,
                        paymentMethod = selectedPaymentMethod,
                        paymentStatus = PaymentStatus.PENDING_RESTAURANT_VERIFICATION,
                        paymentReference = paymentReference.ifEmpty { "REF-DEMO" }
                    )
                    onPlaceOrder(newOrder)
                },
                colors = ButtonDefaults.buttonColors(containerColor = EabayGreen),
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier.fillMaxWidth().height(50.dp)
            ) {
                Text("PLACE ORDER & NOTIFY RESTAURANT", fontWeight = FontWeight.Black, fontSize = 14.sp)
            }
        }
    }
}
