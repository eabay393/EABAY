package com.eabay.app.ui.screens

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.Call
import androidx.compose.material.icons.filled.Star
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.eabay.app.model.MenuItem
import com.eabay.app.model.OrderType
import com.eabay.app.model.Restaurant
import com.eabay.app.theme.*

@Composable
fun RestaurantDetailScreen(
    restaurant: Restaurant,
    onBack: () -> Unit,
    onAddToCart: (MenuItem, Restaurant) -> Unit,
    onOpenCart: () -> Unit
) {
    var selectedOrderType by remember { mutableStateOf(OrderType.DELIVERY) }
    val context = LocalContext.current

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(EabayBg),
        contentPadding = PaddingValues(bottom = 80.dp)
    ) {
        // Top Banner with Back Button
        item {
            Box(modifier = Modifier.fillMaxWidth().height(200.dp)) {
                AsyncImage(
                    model = restaurant.bannerUrl,
                    contentDescription = restaurant.name,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.fillMaxSize()
                )
                IconButton(
                    onClick = onBack,
                    modifier = Modifier
                        .padding(16.dp)
                        .align(Alignment.TopStart)
                        .background(Color.White.copy(alpha = 0.9f), RoundedCornerShape(12.dp))
                ) {
                    Icon(Icons.Default.ArrowBack, contentDescription = "Back", tint = EabayTextPrimary)
                }
            }
        }

        // Restaurant Meta & Order Type Selector
        item {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(EabaySurface)
                    .padding(16.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text(restaurant.name, fontWeight = FontWeight.Black, fontSize = 20.sp, color = EabayTextPrimary)
                        if (restaurant.nameAmharic != null) {
                            Text(restaurant.nameAmharic, fontSize = 13.sp, color = EabayNavy, fontWeight = FontWeight.Bold)
                        }
                    }
                    Surface(color = EabayLightAmber, shape = RoundedCornerShape(8.dp)) {
                        Row(modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Default.Star, contentDescription = null, tint = EabayGold, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("${restaurant.rating}", fontWeight = FontWeight.Black, fontSize = 13.sp, color = Color(0xFF7A5900))
                        }
                    }
                }

                Spacer(modifier = Modifier.height(6.dp))
                Text(restaurant.description, fontSize = 12.sp, color = EabayTextSecondary, lineHeight = 16.sp)
                Spacer(modifier = Modifier.height(10.dp))

                // Three Order Modes (Delivery, Takeaway, Eat-In)
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(EabayBg, RoundedCornerShape(12.dp))
                        .padding(4.dp),
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    listOf(
                        OrderType.DELIVERY to "🛵 Delivery",
                        OrderType.TAKEAWAY to "🛍️ Takeaway",
                        OrderType.EAT_IN to "🍽️ Eat In"
                    ).forEach { (type, label) ->
                        val isSelected = selectedOrderType == type
                        Surface(
                            color = if (isSelected) EabayGreen else Color.Transparent,
                            shape = RoundedCornerShape(8.dp),
                            modifier = Modifier
                                .weight(1f)
                                .clickable { selectedOrderType = type }
                        ) {
                            Text(
                                label,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = if (isSelected) Color.White else EabayTextSecondary,
                                modifier = Modifier.padding(vertical = 8.dp),
                                textAlign = androidx.compose.ui.text.style.TextAlign.Center
                            )
                        }
                    }
                }

                Spacer(modifier = Modifier.height(12.dp))

                // Action Row: WhatsApp & Call Restaurant
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Button(
                        onClick = {
                            val cleanNum = restaurant.whatsappNumber.replace("[^0-9]".toRegex(), "")
                            val msg = "Hello ${restaurant.name}, I would like to order food via EABAY."
                            val intent = Intent(Intent.ACTION_VIEW, Uri.parse("https://wa.me/$cleanNum?text=${Uri.encode(msg)}"))
                            context.startActivity(intent)
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF25D366)),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.weight(1f)
                    ) {
                        Text("WHATSAPP RESTAURANT", fontSize = 11.sp, fontWeight = FontWeight.Black, color = Color.White)
                    }

                    OutlinedButton(
                        onClick = {
                            val intent = Intent(Intent.ACTION_DIAL, Uri.parse("tel:${restaurant.phoneNumber}"))
                            context.startActivity(intent)
                        },
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Icon(Icons.Default.Call, contentDescription = null, tint = EabayNavy, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("CALL", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = EabayNavy)
                    }
                }
            }
        }

        item {
            Text(
                "POPULAR MENU ITEMS",
                style = MaterialTheme.typography.titleMedium,
                color = EabayTextPrimary,
                modifier = Modifier.padding(horizontal = 16.dp, vertical = 12.dp)
            )
        }

        // Menu Items List
        items(restaurant.menu) { item ->
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 5.dp),
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = EabaySurface),
                border = androidx.compose.foundation.BorderStroke(1.dp, EabayBorder)
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(12.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(modifier = Modifier.weight(1f)) {
                        AsyncImage(
                            model = item.imageUrl,
                            contentDescription = item.name,
                            contentScale = ContentScale.Crop,
                            modifier = Modifier
                                .size(70.dp)
                                .clip(RoundedCornerShape(12.dp))
                        )
                        Spacer(modifier = Modifier.width(12.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Text(item.name, fontWeight = FontWeight.Bold, fontSize = 14.sp, color = EabayTextPrimary)
                            if (item.nameAmharic != null) {
                                Text(item.nameAmharic, fontSize = 11.sp, color = EabayNavy, fontWeight = FontWeight.SemiBold)
                            }
                            Text(item.description, fontSize = 11.sp, color = EabayTextSecondary, maxLines = 2)
                            Spacer(modifier = Modifier.height(4.dp))
                            Text("R ${String.format("%.2f", item.price)}", fontWeight = FontWeight.Black, fontSize = 13.sp, color = EabayGreen)
                        }
                    }

                    Spacer(modifier = Modifier.width(8.dp))

                    Button(
                        onClick = { onAddToCart(item, restaurant) },
                        colors = ButtonDefaults.buttonColors(containerColor = EabayGreen),
                        shape = RoundedCornerShape(10.dp),
                        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp)
                    ) {
                        Icon(Icons.Default.Add, contentDescription = null, tint = Color.White, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(2.dp))
                        Text("ADD", fontSize = 11.sp, fontWeight = FontWeight.Black, color = Color.White)
                    }
                }
            }
        }
    }
}
