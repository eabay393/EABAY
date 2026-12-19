package com.eabay.app.ui.screens

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.UploadFile
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.eabay.app.data.EabayApiClient
import com.eabay.app.model.*
import com.eabay.app.theme.*
import kotlinx.coroutines.launch

@Composable
fun CartCheckoutScreen(
    cartItems: List<CartItem>,
    restaurant: Restaurant?,
    session: UserSession?,
    onBack: () -> Unit,
    onGoToAccount: () -> Unit,
    onPlaceOrder: (Order) -> Unit
) {
    val paymentMethods = listOf(
        "Direct Bank Transfer (EFT)",
        "Mobile Money (Telebirr / M-Pesa / CBE)",
        "Cash on Delivery"
    )
    var selectedPaymentMethod by remember { mutableStateOf(paymentMethods.first()) }
    var paymentReference by remember { mutableStateOf("") }
    var hasCustomerPaid by remember { mutableStateOf(false) }

    var customerName by remember(session) { mutableStateOf(session?.displayName ?: "") }
    var customerPhone by remember(session) { mutableStateOf(session?.phone ?: "") }
    var customerAddress by remember(session) {
        mutableStateOf(session?.defaultAddress ?: "120 Oxford Rd, Rosebank, Johannesburg")
    }

    var selectedProofUri by remember { mutableStateOf<Uri?>(null) }
    var uploadedProofPath by remember { mutableStateOf<String?>(null) }
    var isUploadingProof by remember { mutableStateOf(false) }
    var isSubmittingOrder by remember { mutableStateOf(false) }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    var statusNotice by remember { mutableStateOf<String?>(null) }

    val context = LocalContext.current
    val scope = rememberCoroutineScope()

    val proofPickerLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.GetContent()
    ) { uri: Uri? ->
        if (uri != null) {
            selectedProofUri = uri
            errorMessage = null
            if (session != null && session.idToken.isNotBlank()) {
                isUploadingProof = true
                scope.launch {
                    val ref = paymentReference.ifBlank { "PROOF-${System.currentTimeMillis()}" }
                    val res = EabayApiClient.uploadPaymentReceipt(context, uri, session, ref)
                    isUploadingProof = false
                    res.onSuccess { path ->
                        uploadedProofPath = path
                        hasCustomerPaid = true
                        statusNotice = "Payment receipt uploaded securely to Supabase."
                    }.onFailure { err ->
                        errorMessage = err.message ?: "Unable to upload payment proof."
                    }
                }
            } else {
                statusNotice = "Receipt selected locally. Sign in on Account tab to upload to cloud storage."
            }
        }
    }

    val subtotal = cartItems.sumOf { it.menuItem.price * it.quantity }
    val deliveryFee = restaurant?.deliveryFee ?: 25.0
    val total = subtotal + deliveryFee
    val isTransferMethod = selectedPaymentMethod != "Cash on Delivery"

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
                    Text("Checkout & Direct Payment", fontWeight = FontWeight.Black, fontSize = 18.sp, color = EabayTextPrimary)
                    Text("Pre-launch Direct Transfer & Cash mode", fontSize = 11.sp, color = EabayTextSecondary)
                }
            }
            Spacer(modifier = Modifier.height(12.dp))
        }

        if (cartItems.isEmpty()) {
            item {
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(16.dp),
                    colors = CardDefaults.cardColors(containerColor = EabaySurface),
                    border = BorderStroke(1.dp, EabayBorder)
                ) {
                    Column(
                        modifier = Modifier.padding(24.dp).fillMaxWidth(),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Text("Your cart is empty", fontWeight = FontWeight.Bold, fontSize = 15.sp, color = EabayTextPrimary)
                        Spacer(modifier = Modifier.height(6.dp))
                        Text("Add dishes from any kitchen to continue.", fontSize = 12.sp, color = EabayTextSecondary)
                        Spacer(modifier = Modifier.height(12.dp))
                        Button(onClick = onBack, colors = ButtonDefaults.buttonColors(containerColor = EabayGreen)) {
                            Text("BROWSE RESTAURANTS", fontWeight = FontWeight.Bold)
                        }
                    }
                }
            }
            return@LazyColumn
        }

        if (session == null) {
            item {
                Card(
                    modifier = Modifier.fillMaxWidth().padding(bottom = 12.dp),
                    shape = RoundedCornerShape(12.dp),
                    colors = CardDefaults.cardColors(containerColor = EabayLightAmber),
                    border = BorderStroke(1.dp, EabayGold)
                ) {
                    Row(
                        modifier = Modifier.padding(12.dp).fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text("Sign in for cloud sync", fontWeight = FontWeight.Bold, fontSize = 12.sp, color = EabayTextPrimary)
                            Text("Sign in on Account tab to submit orders & receipts to live storage.", fontSize = 11.sp, color = EabayTextSecondary)
                        }
                        TextButton(onClick = onGoToAccount) {
                            Text("SIGN IN", fontWeight = FontWeight.Black, color = EabayNavy)
                        }
                    }
                }
            }
        }

        // Cart Items List
        items(cartItems) { item ->
            Card(
                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                shape = RoundedCornerShape(12.dp),
                colors = CardDefaults.cardColors(containerColor = EabaySurface),
                border = BorderStroke(1.dp, EabayBorder)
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

        // Delivery Details
        item {
            Spacer(modifier = Modifier.height(14.dp))
            Text("DELIVERY DETAILS", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = EabayTextPrimary)
            Spacer(modifier = Modifier.height(8.dp))

            OutlinedTextField(
                value = customerName,
                onValueChange = { customerName = it },
                label = { Text("Full Name") },
                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                shape = RoundedCornerShape(12.dp),
                singleLine = true
            )
            OutlinedTextField(
                value = customerPhone,
                onValueChange = { customerPhone = it },
                label = { Text("Phone / WhatsApp Number") },
                placeholder = { Text("+27 ...") },
                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                shape = RoundedCornerShape(12.dp),
                singleLine = true
            )
            OutlinedTextField(
                value = customerAddress,
                onValueChange = { customerAddress = it },
                label = { Text("Delivery Address") },
                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                shape = RoundedCornerShape(12.dp)
            )
        }

        // Payment Method Selection
        item {
            Spacer(modifier = Modifier.height(16.dp))
            Text("CHOOSE PAYMENT METHOD", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = EabayTextPrimary)
            Text("Online card & gateway rails are paused until post-launch verification.", fontSize = 11.sp, color = EabayTextSecondary)
            Spacer(modifier = Modifier.height(8.dp))

            paymentMethods.forEach { method ->
                Surface(
                    color = if (selectedPaymentMethod == method) EabayLightGreen else EabaySurface,
                    shape = RoundedCornerShape(12.dp),
                    border = BorderStroke(
                        1.dp,
                        if (selectedPaymentMethod == method) EabayGreen else EabayBorder
                    ),
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 4.dp)
                        .clickable { selectedPaymentMethod = method }
                ) {
                    Row(
                        modifier = Modifier.padding(12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(method, fontWeight = FontWeight.Bold, fontSize = 13.sp, color = EabayTextPrimary, modifier = Modifier.weight(1f))
                        RadioButton(
                            selected = selectedPaymentMethod == method,
                            onClick = { selectedPaymentMethod = method },
                            colors = RadioButtonDefaults.colors(selectedColor = EabayGreen)
                        )
                    }
                }
            }
        }

        // Merchant Payment Account Instructions
        item {
            restaurant?.paymentAccounts?.let { acc ->
                Spacer(modifier = Modifier.height(12.dp))
                Card(
                    shape = RoundedCornerShape(14.dp),
                    colors = CardDefaults.cardColors(containerColor = EabayLightAmber),
                    border = BorderStroke(1.dp, EabayGold),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Text("MERCHANT PAYMENT DETAILS", fontWeight = FontWeight.Black, fontSize = 11.sp, color = Color(0xFF7A5900))
                        Text(restaurant.name, fontWeight = FontWeight.Bold, fontSize = 13.sp, color = EabayTextPrimary)
                        Spacer(modifier = Modifier.height(6.dp))

                        when (selectedPaymentMethod) {
                            "Direct Bank Transfer (EFT)" -> {
                                Text("Bank: ${acc.bankName ?: "Configured on merchant confirmation"}", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                                Text("Account: ${acc.bankAccountNumber ?: "Contact merchant via WhatsApp"}", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                                Text("Branch Code: ${acc.bankBranchCode ?: "-"}", fontSize = 12.sp)
                            }
                            "Mobile Money (Telebirr / M-Pesa / CBE)" -> {
                                Text("Merchant WhatsApp / Mobile Money: ${restaurant.whatsappNumber}", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                                Text("Send transfer directly and upload your screenshot/slip below.", fontSize = 11.sp, color = EabayTextSecondary)
                            }
                            else -> {
                                Text("Pay cash to the courier upon delivery arrival.", fontSize = 12.sp, color = EabayTextSecondary)
                            }
                        }
                    }
                }
            }
        }

        // Proof of Payment Upload & Reference Input
        if (isTransferMethod) {
            item {
                Spacer(modifier = Modifier.height(14.dp))
                OutlinedTextField(
                    value = paymentReference,
                    onValueChange = { paymentReference = it },
                    label = { Text("Transfer Reference / Transaction ID *") },
                    placeholder = { Text("e.g. EFT-849201 or Telebirr Ref") },
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp),
                    singleLine = true
                )

                Spacer(modifier = Modifier.height(10.dp))

                OutlinedButton(
                    onClick = { proofPickerLauncher.launch("*/*") },
                    enabled = !isUploadingProof,
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    if (isUploadingProof) {
                        CircularProgressIndicator(modifier = Modifier.size(16.dp), strokeWidth = 2.dp)
                        Spacer(modifier = Modifier.width(8.dp))
                        Text("UPLOADING RECEIPT...")
                    } else {
                        Icon(Icons.Default.UploadFile, contentDescription = null, tint = EabayNavy)
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            when {
                                uploadedProofPath != null -> "RECEIPT UPLOADED ✓"
                                selectedProofUri != null -> "RECEIPT ATTACHED ✓"
                                else -> "ATTACH PAYMENT RECEIPT (IMAGE / PDF)"
                            },
                            fontWeight = FontWeight.Bold,
                            color = EabayNavy
                        )
                    }
                }

                Spacer(modifier = Modifier.height(10.dp))

                Button(
                    onClick = { hasCustomerPaid = !hasCustomerPaid },
                    colors = ButtonDefaults.buttonColors(
                        containerColor = if (hasCustomerPaid) Color(0xFF008C57) else EabayNavy
                    ),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Icon(Icons.Default.Check, contentDescription = null, tint = Color.White)
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(
                        if (hasCustomerPaid) "TRANSFER CONFIRMED BY CUSTOMER" else "MARK TRANSFER AS SENT",
                        fontWeight = FontWeight.Black
                    )
                }
            }
        }

        // Order Pricing Summary & Error Banner
        item {
            Spacer(modifier = Modifier.height(16.dp))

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
                HorizontalDivider(modifier = Modifier.padding(vertical = 8.dp), color = EabayBorder)
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Total (ZAR)", fontWeight = FontWeight.Black, fontSize = 14.sp)
                    Text("R ${String.format("%.2f", total)}", fontWeight = FontWeight.Black, fontSize = 16.sp, color = EabayGreen)
                }
            }

            if (errorMessage != null) {
                Spacer(modifier = Modifier.height(10.dp))
                Surface(
                    color = EabayLightRose,
                    shape = RoundedCornerShape(10.dp),
                    border = BorderStroke(1.dp, EabayCrimson),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(errorMessage!!, color = EabayCrimson, fontSize = 12.sp, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(12.dp))
                }
            }

            if (statusNotice != null) {
                Spacer(modifier = Modifier.height(10.dp))
                Surface(
                    color = EabayLightGreen,
                    shape = RoundedCornerShape(10.dp),
                    border = BorderStroke(1.dp, EabayGreen),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(statusNotice!!, color = EabayGreenDark, fontSize = 12.sp, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(12.dp))
                }
            }

            Spacer(modifier = Modifier.height(16.dp))

            Button(
                enabled = !isSubmittingOrder && !isUploadingProof,
                onClick = {
                    errorMessage = null
                    if (customerName.isBlank() || customerPhone.isBlank() || customerAddress.isBlank()) {
                        errorMessage = "Please enter your name, phone number, and delivery address."
                        return@Button
                    }
                    if (isTransferMethod && paymentReference.isBlank() && uploadedProofPath == null && selectedProofUri == null) {
                        errorMessage = "Enter a payment reference or attach your payment receipt before placing a transfer order."
                        return@Button
                    }

                    val generatedRef = paymentReference.trim().ifBlank {
                        if (selectedPaymentMethod == "Cash on Delivery") "COD" else "PENDING-REF"
                    }
                    val orderNum = "EABAY-${(100000..999999).random()}"
                    val newOrder = Order(
                        id = "ord-${System.currentTimeMillis()}",
                        orderNumber = orderNum,
                        restaurantId = restaurant?.id ?: cartItems.first().restaurantId,
                        restaurantName = restaurant?.name ?: cartItems.first().restaurantName,
                        restaurantWhatsapp = restaurant?.whatsappNumber ?: "+27732154120",
                        customerName = customerName.trim(),
                        customerPhone = customerPhone.trim(),
                        customerAddress = customerAddress.trim(),
                        items = cartItems.toList(),
                        subtotal = subtotal,
                        deliveryFee = deliveryFee,
                        tip = 0.0,
                        total = total,
                        paymentMethod = selectedPaymentMethod,
                        paymentStatus = if (uploadedProofPath != null) PaymentStatus.PROOF_SUBMITTED else PaymentStatus.PENDING_RESTAURANT_VERIFICATION,
                        paymentReference = generatedRef,
                        paymentProofUrl = uploadedProofPath
                    )

                    if (EabayApiClient.isBackendConfigured() && session != null) {
                        isSubmittingOrder = true
                        scope.launch {
                            val res = EabayApiClient.submitOrder(newOrder, session)
                            isSubmittingOrder = false
                            res.onSuccess { serverId ->
                                onPlaceOrder(newOrder.copy(id = serverId))
                            }.onFailure { err ->
                                errorMessage = "Server order verification failed: ${err.message}"
                            }
                        }
                    } else {
                        onPlaceOrder(newOrder)
                    }
                },
                colors = ButtonDefaults.buttonColors(containerColor = EabayGreen),
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier.fillMaxWidth().height(50.dp)
            ) {
                if (isSubmittingOrder) {
                    CircularProgressIndicator(color = Color.White, modifier = Modifier.size(20.dp), strokeWidth = 2.dp)
                } else {
                    Text("PLACE ORDER", fontWeight = FontWeight.Black, fontSize = 14.sp)
                }
            }
        }
    }
}
