package com.eabay.app.ui.screens

import android.content.Intent
import android.net.Uri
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
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.eabay.app.navigation.Screen
import com.eabay.app.theme.*

@Composable
fun AccountScreen(
    onNavigate: (String) -> Unit
) {
    val context = LocalContext.current
    var selectedLang by remember { mutableStateOf("English") }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(EabayBg),
        contentPadding = PaddingValues(16.dp)
    ) {
        // User Profile Card
        item {
            Card(
                shape = RoundedCornerShape(18.dp),
                colors = CardDefaults.cardColors(containerColor = EabaySurface),
                border = androidx.compose.foundation.BorderStroke(1.dp, EabayBorder),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier.padding(16.dp).fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        modifier = Modifier
                            .size(54.dp)
                            .clip(CircleShape)
                            .background(EabayNavy),
                        contentAlignment = Alignment.Center
                    ) {
                        Text("DB", color = EabayGold, fontWeight = FontWeight.Black, fontSize = 18.sp)
                    }
                    Spacer(modifier = Modifier.width(14.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Text("Dawit Bekele", fontWeight = FontWeight.Black, fontSize = 16.sp, color = EabayTextPrimary)
                        Text("+27 71 892 4110 • Customer", fontSize = 12.sp, color = EabayTextSecondary)
                        Text("Johannesburg, Gauteng", fontSize = 11.sp, color = EabayGreen, fontWeight = FontWeight.Bold)
                    }
                }
            }
            Spacer(modifier = Modifier.height(14.dp))
        }

        // Language Switcher (English, Amharic, Zulu)
        item {
            Card(
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = EabaySurface),
                border = androidx.compose.foundation.BorderStroke(1.dp, EabayBorder),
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
                                    textAlign = androidx.compose.ui.text.style.TextAlign.Center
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
                    border = androidx.compose.foundation.BorderStroke(1.dp, EabayBorder)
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
                    border = androidx.compose.foundation.BorderStroke(1.dp, EabayBorder)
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
                border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFF25D366)),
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
