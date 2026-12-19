package com.eabay.app.ui.screens

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.eabay.app.data.EabayApiClient
import com.eabay.app.model.UserSession
import com.eabay.app.navigation.Screen
import com.eabay.app.theme.*
import kotlinx.coroutines.launch

@Composable
fun AccountScreen(
    session: UserSession?,
    onSessionChange: (UserSession?) -> Unit,
    onNavigate: (String) -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var selectedLang by remember { mutableStateOf("English") }

    var isRegisterMode by remember { mutableStateOf(false) }
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var fullName by remember { mutableStateOf("") }
    var phone by remember { mutableStateOf("+27 ") }
    var isLoading by remember { mutableStateOf(false) }
    var authError by remember { mutableStateOf<String?>(null) }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(EabayBg),
        contentPadding = PaddingValues(16.dp)
    ) {
        // User Profile or Firebase Auth Sign-In Card
        item {
            if (session != null) {
                val initials = session.displayName
                    .split(" ")
                    .filter { it.isNotBlank() }
                    .take(2)
                    .joinToString("") { it.first().uppercase() }
                    .ifBlank { "EA" }

                Card(
                    shape = RoundedCornerShape(18.dp),
                    colors = CardDefaults.cardColors(containerColor = EabaySurface),
                    border = BorderStroke(1.dp, EabayBorder),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(54.dp)
                                    .clip(CircleShape)
                                    .background(EabayNavy),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(initials, color = EabayGold, fontWeight = FontWeight.Black, fontSize = 18.sp)
                            }
                            Spacer(modifier = Modifier.width(14.dp))
                            Column(modifier = Modifier.weight(1f)) {
                                Text(session.displayName, fontWeight = FontWeight.Black, fontSize = 16.sp, color = EabayTextPrimary)
                                Text(session.email, fontSize = 12.sp, color = EabayTextSecondary)
                                Text(
                                    "UID: ${session.uid.take(10)}... • ${session.role.uppercase()}",
                                    fontSize = 11.sp,
                                    color = EabayGreen,
                                    fontWeight = FontWeight.Bold
                                )
                            }
                        }
                        Spacer(modifier = Modifier.height(12.dp))
                        OutlinedButton(
                            onClick = { onSessionChange(null) },
                            shape = RoundedCornerShape(10.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text("SIGN OUT", fontWeight = FontWeight.Bold, color = EabayCrimson)
                        }
                    }
                }
            } else {
                Card(
                    shape = RoundedCornerShape(18.dp),
                    colors = CardDefaults.cardColors(containerColor = EabaySurface),
                    border = BorderStroke(1.dp, EabayBorder),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Text(
                            if (isRegisterMode) "CREATE EABAY ACCOUNT" else "SIGN IN TO EABAY",
                            fontWeight = FontWeight.Black,
                            fontSize = 15.sp,
                            color = EabayTextPrimary
                        )
                        Text(
                            "Firebase Authentication required for order sync & receipt uploads",
                            fontSize = 11.sp,
                            color = EabayTextSecondary
                        )
                        Spacer(modifier = Modifier.height(10.dp))

                        if (isRegisterMode) {
                            OutlinedTextField(
                                value = fullName,
                                onValueChange = { fullName = it },
                                label = { Text("Full Name") },
                                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                                shape = RoundedCornerShape(10.dp),
                                singleLine = true
                            )
                            OutlinedTextField(
                                value = phone,
                                onValueChange = { phone = it },
                                label = { Text("Phone Number") },
                                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                                shape = RoundedCornerShape(10.dp),
                                singleLine = true
                            )
                        }

                        OutlinedTextField(
                            value = email,
                            onValueChange = { email = it },
                            label = { Text("Email Address") },
                            modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                            shape = RoundedCornerShape(10.dp),
                            singleLine = true
                        )

                        OutlinedTextField(
                            value = password,
                            onValueChange = { password = it },
                            label = { Text("Password") },
                            visualTransformation = PasswordVisualTransformation(),
                            modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                            shape = RoundedCornerShape(10.dp),
                            singleLine = true
                        )

                        if (authError != null) {
                            Spacer(modifier = Modifier.height(6.dp))
                            Surface(
                                color = EabayLightRose,
                                shape = RoundedCornerShape(8.dp),
                                border = BorderStroke(1.dp, EabayCrimson),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Text(
                                    authError!!,
                                    color = EabayCrimson,
                                    fontSize = 11.sp,
                                    modifier = Modifier.padding(10.dp)
                                )
                            }
                        }

                        Spacer(modifier = Modifier.height(10.dp))

                        Button(
                            enabled = !isLoading,
                            onClick = {
                                authError = null
                                if (email.isBlank() || password.length < 6) {
                                    authError = "Enter a valid email and password (6+ characters)."
                                    return@Button
                                }
                                isLoading = true
                                scope.launch {
                                    val result = if (isRegisterMode) {
                                        EabayApiClient.registerWithEmail(email, password, fullName, phone)
                                    } else {
                                        EabayApiClient.signInWithEmail(email, password)
                                    }
                                    isLoading = false
                                    result.onSuccess { newSession ->
                                        onSessionChange(newSession)
                                        password = ""
                                    }.onFailure { err ->
                                        authError = err.message ?: "Authentication failed."
                                    }
                                }
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = EabayGreen),
                            shape = RoundedCornerShape(10.dp),
                            modifier = Modifier.fillMaxWidth().height(46.dp)
                        ) {
                            if (isLoading) {
                                CircularProgressIndicator(color = Color.White, modifier = Modifier.size(18.dp), strokeWidth = 2.dp)
                            } else {
                                Text(
                                    if (isRegisterMode) "CREATE ACCOUNT" else "SIGN IN",
                                    fontWeight = FontWeight.Black,
                                    color = Color.White
                                )
                            }
                        }

                        TextButton(
                            onClick = {
                                isRegisterMode = !isRegisterMode
                                authError = null
                            },
                            modifier = Modifier.align(Alignment.CenterHorizontally)
                        ) {
                            Text(
                                if (isRegisterMode) "Already have an account? Sign In" else "New to EABAY? Create Account",
                                fontSize = 12.sp,
                                color = EabayNavy,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }
                }
            }
            Spacer(modifier = Modifier.height(14.dp))
        }

        // Language Switcher
        item {
            Card(
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = EabaySurface),
                border = BorderStroke(1.dp, EabayBorder),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text("APP LANGUAGE / ቋንቋ", fontWeight = FontWeight.Bold, fontSize = 11.sp, color = EabayTextSecondary)
                    Spacer(modifier = Modifier.height(8.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        listOf("English" to "🇬🇧", "አማርኛ" to "🇪🇹", "isiZulu" to "🇿🇦").forEach { (lang, flag) ->
                            val isSelected = selectedLang == lang
                            Surface(
                                color = if (isSelected) EabayGreen else EabayBg,
                                shape = RoundedCornerShape(8.dp),
                                modifier = Modifier
                                    .weight(1f)
                                    .clickable { selectedLang = lang }
                            ) {
                                Text(
                                    "$flag $lang",
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = if (isSelected) Color.White else EabayTextPrimary,
                                    modifier = Modifier.padding(vertical = 8.dp),
                                    textAlign = TextAlign.Center
                                )
                            }
                        }
                    }
                }
            }
            Spacer(modifier = Modifier.height(14.dp))
        }

        // Business Dashboards & Portals
        item {
            Text("BUSINESS & DRIVER TERMINALS", fontWeight = FontWeight.Black, fontSize = 12.sp, color = EabayTextPrimary)
            Spacer(modifier = Modifier.height(8.dp))

            listOf(
                "Restaurant Kitchen Portal" to Screen.RestaurantDashboard.route,
                "Rider Delivery Terminal" to Screen.RiderDashboard.route,
                "Seller Marketplace Portal" to Screen.SellerDashboard.route,
                "Admin Master HQ" to Screen.AdminDashboard.route
            ).forEach { (title, route) ->
                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 4.dp)
                        .clickable { onNavigate(route) },
                    shape = RoundedCornerShape(12.dp),
                    colors = CardDefaults.cardColors(containerColor = EabaySurface),
                    border = BorderStroke(1.dp, EabayBorder)
                ) {
                    Row(
                        modifier = Modifier.padding(14.dp).fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(title, fontWeight = FontWeight.Bold, fontSize = 13.sp, color = EabayTextPrimary)
                        Icon(Icons.Default.ChevronRight, contentDescription = null, tint = EabayTextSecondary)
                    }
                }
            }
            Spacer(modifier = Modifier.height(14.dp))
        }

        // Registration Shortcuts
        item {
            Text("JOIN EABAY NETWORK", fontWeight = FontWeight.Black, fontSize = 12.sp, color = EabayTextPrimary)
            Spacer(modifier = Modifier.height(8.dp))

            listOf(
                "Register Your Restaurant" to Screen.RegisterRestaurant.route,
                "Register as Delivery Rider" to Screen.RegisterRider.route,
                "Register as Shop / Seller" to Screen.RegisterSeller.route
            ).forEach { (title, route) ->
                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 4.dp)
                        .clickable { onNavigate(route) },
                    shape = RoundedCornerShape(12.dp),
                    colors = CardDefaults.cardColors(containerColor = EabaySurface),
                    border = BorderStroke(1.dp, EabayBorder)
                ) {
                    Row(
                        modifier = Modifier.padding(14.dp).fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(title, fontWeight = FontWeight.Bold, fontSize = 13.sp, color = EabayGreen)
                        Icon(Icons.Default.Add, contentDescription = null, tint = EabayGreen)
                    }
                }
            }
            Spacer(modifier = Modifier.height(14.dp))
        }

        // WhatsApp Customer Support
        item {
            Card(
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = Color(0xFF25D366).copy(alpha = 0.1f)),
                border = BorderStroke(1.dp, Color(0xFF25D366)),
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable {
                        val intent = Intent(Intent.ACTION_VIEW, Uri.parse("https://wa.me/27732154120?text=Hello%20EABAY%20Support,%20I%20need%20assistance"))
                        context.startActivity(intent)
                    }
            ) {
                Row(
                    modifier = Modifier.padding(14.dp).fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("💬", fontSize = 20.sp)
                    Spacer(modifier = Modifier.width(10.dp))
                    Column {
                        Text("24/7 WhatsApp Support Desk", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = Color(0xFF1E7E34))
                        Text("Direct chat with EABAY community team in SA", fontSize = 11.sp, color = EabayTextSecondary)
                    }
                }
            }
        }
    }
}
