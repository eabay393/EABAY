package com.eabay.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.eabay.app.model.Restaurant
import com.eabay.app.model.RestaurantPaymentAccounts
import com.eabay.app.theme.*

@Composable
fun RegisterRestaurantScreen(
    onBack: () -> Unit,
    onSubmit: (Restaurant) -> Unit
) {
    var restaurantName by remember { mutableStateOf("") }
    var cuisine by remember { mutableStateOf("Ethiopian Traditional") }
    var phone by remember { mutableStateOf("+27 ") }
    var whatsapp by remember { mutableStateOf("+27 ") }
    var address by remember { mutableStateOf("") }
    var suburb by remember { mutableStateOf("") }
    var city by remember { mutableStateOf("Johannesburg") }
    var province by remember { mutableStateOf("Gauteng") }

    // Pre-launch Direct Payment Accounts
    var bankName by remember { mutableStateOf("First National Bank (FNB)") }
    var bankAccName by remember { mutableStateOf("") }
    var bankAccNumber by remember { mutableStateOf("") }
    var bankBranchCode by remember { mutableStateOf("250655") }
    var validationError by remember { mutableStateOf<String?>(null) }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(EabayBg),
        contentPadding = PaddingValues(16.dp)
    ) {
        item {
            Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                IconButton(onClick = onBack) {
                    Icon(Icons.Default.ArrowBack, contentDescription = "Back")
                }
                Column {
                    Text("Register Restaurant", fontWeight = FontWeight.Black, fontSize = 18.sp, color = EabayTextPrimary)
                    Text("New applications require admin verification before going live", fontSize = 11.sp, color = EabayTextSecondary)
                }
            }
            Spacer(modifier = Modifier.height(14.dp))
        }

        item {
            Text("1. RESTAURANT PROFILE", fontWeight = FontWeight.Bold, fontSize = 12.sp, color = EabayTextPrimary)
            Spacer(modifier = Modifier.height(8.dp))

            OutlinedTextField(
                value = restaurantName,
                onValueChange = { restaurantName = it },
                label = { Text("Restaurant Name *") },
                placeholder = { Text("e.g. Addis Habesha Kitchen") },
                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                shape = RoundedCornerShape(12.dp),
                singleLine = true
            )

            OutlinedTextField(
                value = cuisine,
                onValueChange = { cuisine = it },
                label = { Text("Cuisine / Specialty *") },
                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                shape = RoundedCornerShape(12.dp),
                singleLine = true
            )

            OutlinedTextField(
                value = phone,
                onValueChange = { phone = it },
                label = { Text("Official Contact Phone *") },
                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                shape = RoundedCornerShape(12.dp),
                singleLine = true
            )

            OutlinedTextField(
                value = whatsapp,
                onValueChange = { whatsapp = it },
                label = { Text("WhatsApp Orders Number *") },
                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                shape = RoundedCornerShape(12.dp),
                singleLine = true
            )

            OutlinedTextField(
                value = address,
                onValueChange = { address = it },
                label = { Text("Street Address *") },
                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                shape = RoundedCornerShape(12.dp),
                singleLine = true
            )

            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(
                    value = suburb,
                    onValueChange = { suburb = it },
                    label = { Text("Suburb") },
                    modifier = Modifier.weight(1f).padding(vertical = 4.dp),
                    shape = RoundedCornerShape(12.dp),
                    singleLine = true
                )
                OutlinedTextField(
                    value = city,
                    onValueChange = { city = it },
                    label = { Text("City") },
                    modifier = Modifier.weight(1f).padding(vertical = 4.dp),
                    shape = RoundedCornerShape(12.dp),
                    singleLine = true
                )
            }
        }

        item {
            Spacer(modifier = Modifier.height(16.dp))
            Text("2. DIRECT BANK / MOBILE TRANSFER PAYOUTS", fontWeight = FontWeight.Black, fontSize = 12.sp, color = EabayNavy)
            Text("Customers pay via Direct Bank Transfer, Mobile Money, or Cash on Delivery.", fontSize = 11.sp, color = EabayTextSecondary)
            Spacer(modifier = Modifier.height(8.dp))

            OutlinedTextField(
                value = bankName,
                onValueChange = { bankName = it },
                label = { Text("Bank Name (FNB, Standard Bank, Absa, Nedbank, Capitec)") },
                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                shape = RoundedCornerShape(12.dp),
                singleLine = true
            )

            OutlinedTextField(
                value = bankAccName,
                onValueChange = { bankAccName = it },
                label = { Text("Account Holder Name *") },
                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                shape = RoundedCornerShape(12.dp),
                singleLine = true
            )

            OutlinedTextField(
                value = bankAccNumber,
                onValueChange = { bankAccNumber = it },
                label = { Text("Bank Account Number *") },
                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                shape = RoundedCornerShape(12.dp),
                singleLine = true
            )

            OutlinedTextField(
                value = bankBranchCode,
                onValueChange = { bankBranchCode = it },
                label = { Text("Branch Code") },
                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                shape = RoundedCornerShape(12.dp),
                singleLine = true
            )

            if (validationError != null) {
                Spacer(modifier = Modifier.height(10.dp))
                Surface(
                    color = EabayLightRose,
                    shape = RoundedCornerShape(10.dp),
                    border = BorderStroke(1.dp, EabayCrimson),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(validationError!!, color = EabayCrimson, fontSize = 12.sp, modifier = Modifier.padding(12.dp))
                }
            }

            Spacer(modifier = Modifier.height(16.dp))

            Button(
                onClick = {
                    validationError = null
                    if (restaurantName.isBlank() || phone.trim().length < 7 || address.isBlank() || bankAccNumber.isBlank()) {
                        validationError = "Please complete Restaurant Name, Contact Phone, Street Address, and Bank Account Number."
                        return@Button
                    }
                    val created = Restaurant(
                        id = "rest-pending-${System.currentTimeMillis()}",
                        name = restaurantName.trim(),
                        cuisine = cuisine.trim().ifBlank { "Traditional Kitchen" },
                        rating = 5.0,
                        reviewsCount = 0,
                        deliveryTimeMinutes = "30-45 min",
                        deliveryFee = 25.0,
                        minimumOrder = 80.0,
                        isOpen = false,
                        suburb = suburb.trim().ifBlank { "Local" },
                        city = city.trim().ifBlank { "Johannesburg" },
                        province = province.trim().ifBlank { "Gauteng" },
                        address = address.trim(),
                        phoneNumber = phone.trim(),
                        whatsappNumber = whatsapp.trim().ifBlank { phone.trim() },
                        logoUrl = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200",
                        bannerUrl = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800",
                        description = "Application submitted for admin verification.",
                        paymentAccounts = RestaurantPaymentAccounts(
                            bankName = bankName.trim(),
                            bankAccountNumber = bankAccNumber.trim(),
                            bankBranchCode = bankBranchCode.trim(),
                            bankAccountName = bankAccName.trim().ifBlank { restaurantName.trim() },
                            cashEnabled = true
                        )
                    )
                    onSubmit(created)
                },
                colors = ButtonDefaults.buttonColors(containerColor = EabayGreen),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.fillMaxWidth().height(48.dp)
            ) {
                Text("SUBMIT FOR ADMIN REVIEW", fontWeight = FontWeight.Black, fontSize = 13.sp)
            }
        }
    }
}

@Composable
fun PortalModuleScreen(
    title: String,
    subtitle: String,
    details: String,
    onBack: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(EabayBg)
            .padding(16.dp)
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            IconButton(onClick = onBack) {
                Icon(Icons.Default.ArrowBack, contentDescription = "Back", tint = EabayTextPrimary)
            }
            Column {
                Text(title, fontWeight = FontWeight.Black, fontSize = 18.sp, color = EabayTextPrimary)
                Text(subtitle, fontSize = 11.sp, color = EabayTextSecondary)
            }
        }
        Spacer(modifier = Modifier.height(16.dp))
        Card(
            shape = RoundedCornerShape(16.dp),
            colors = CardDefaults.cardColors(containerColor = EabaySurface),
            border = BorderStroke(1.dp, EabayBorder),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(18.dp)) {
                Text(details, fontSize = 13.sp, color = EabayTextPrimary, lineHeight = 19.sp)
                Spacer(modifier = Modifier.height(14.dp))
                Button(
                    onClick = onBack,
                    colors = ButtonDefaults.buttonColors(containerColor = EabayGreen),
                    shape = RoundedCornerShape(10.dp)
                ) {
                    Text("RETURN TO ACCOUNT", fontWeight = FontWeight.Bold, color = Color.White)
                }
            }
        }
    }
}
