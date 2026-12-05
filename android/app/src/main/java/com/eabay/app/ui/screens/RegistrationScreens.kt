package com.eabay.app.ui.screens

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
import com.eabay.app.theme.*

@Composable
fun RegisterRestaurantScreen(
    onBack: () -> Unit,
    onSubmit: () -> Unit
) {
    var restaurantName by remember { mutableStateOf("") }
    var cuisine by remember { mutableStateOf("Ethiopian Traditional") }
    var phone by remember { mutableStateOf("+27 ") }
    var whatsapp by remember { mutableStateOf("+27 ") }
    var address by remember { mutableStateOf("") }
    var province by remember { mutableStateOf("Gauteng") }

    // Payment Setup Fields
    var shop2shopCode by remember { mutableStateOf("") }
    var kazangCode by remember { mutableStateOf("") }
    var flashCode by remember { mutableStateOf("") }
    var bankName by remember { mutableStateOf("First National Bank (FNB)") }
    var bankAccNumber by remember { mutableStateOf("") }
    var bankBranchCode by remember { mutableStateOf("250655") }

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
                    Text("Join EABAY Food Delivery Network in SA", fontSize = 11.sp, color = EabayTextSecondary)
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
                label = { Text("Restaurant Name") },
                placeholder = { Text("e.g. Addis Habesha Kitchen") },
                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                shape = RoundedCornerShape(12.dp)
            )

            OutlinedTextField(
                value = phone,
                onValueChange = { phone = it },
                label = { Text("Official Contact Phone") },
                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                shape = RoundedCornerShape(12.dp)
            )

            OutlinedTextField(
                value = whatsapp,
                onValueChange = { whatsapp = it },
                label = { Text("WhatsApp Orders Number") },
                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                shape = RoundedCornerShape(12.dp)
            )

            OutlinedTextField(
                value = address,
                onValueChange = { address = it },
                label = { Text("Street Address, Suburb, City") },
                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                shape = RoundedCornerShape(12.dp)
            )
        }

        item {
            Spacer(modifier = Modifier.height(16.dp))
            Text("2. PAYMENT ACCOUNT SETUP (VERY IMPORTANT)", fontWeight = FontWeight.Black, fontSize = 12.sp, color = EabayNavy)
            Text("Each restaurant must configure its own payment accounts", fontSize = 11.sp, color = EabayTextSecondary)
            Spacer(modifier = Modifier.height(8.dp))

            OutlinedTextField(
                value = shop2shopCode,
                onValueChange = { shop2shopCode = it },
                label = { Text("Shop2Shop Merchant Number") },
                placeholder = { Text("e.g. S2S-749201") },
                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                shape = RoundedCornerShape(12.dp)
            )

            OutlinedTextField(
                value = kazangCode,
                onValueChange = { kazangCode = it },
                label = { Text("Kazang Terminal Code") },
                placeholder = { Text("e.g. KAZ-382910") },
                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                shape = RoundedCornerShape(12.dp)
            )

            OutlinedTextField(
                value = flashCode,
                onValueChange = { flashCode = it },
                label = { Text("Flash Merchant / Account Code") },
                placeholder = { Text("e.g. FLS-102948") },
                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                shape = RoundedCornerShape(12.dp)
            )

            OutlinedTextField(
                value = bankName,
                onValueChange = { bankName = it },
                label = { Text("Bank Name (FNB, Standard Bank, Absa, Nedbank, Capitec)") },
                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                shape = RoundedCornerShape(12.dp)
            )

            OutlinedTextField(
                value = bankAccNumber,
                onValueChange = { bankAccNumber = it },
                label = { Text("Bank Account Number") },
                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                shape = RoundedCornerShape(12.dp)
            )

            OutlinedTextField(
                value = bankBranchCode,
                onValueChange = { bankBranchCode = it },
                label = { Text("Branch Code") },
                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                shape = RoundedCornerShape(12.dp)
            )

            Spacer(modifier = Modifier.height(16.dp))

            Button(
                onClick = onSubmit,
                colors = ButtonDefaults.buttonColors(containerColor = EabayGreen),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.fillMaxWidth().height(48.dp)
            ) {
                Text("SUBMIT RESTAURANT REGISTRATION", fontWeight = FontWeight.Black, fontSize = 13.sp)
            }
        }
    }
}
