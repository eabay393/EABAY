package com.eabay.app.ui.screens

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.eabay.app.model.Restaurant
import com.eabay.app.theme.*

@Composable
fun HomeScreen(
    restaurants: List<Restaurant>,
    deliveryAddress: String = "120 Oxford Rd, Rosebank, Johannesburg",
    isBackendConnected: Boolean = false,
    onSelectRestaurant: (String) -> Unit,
    onNavigateService: (String) -> Unit
) {
    var searchQuery by remember { mutableStateOf("") }
    var selectedCategory by remember { mutableStateOf<String?>(null) }
    val context = LocalContext.current

    val cravingCategories = listOf(
        "Breakfast" to "🍳",
        "Lunch" to "🍲",
        "Dinner" to "🍽️",
        "Injera" to "🫓",
        "Coffee" to "☕",
        "Drinks" to "🥤",
        "Vegetarian" to "🥗",
        "Specials" to "⭐"
    )

    val servicePills = listOf(
        "FOOD" to "🍲",
        "SHOP" to "🛍️",
        "GROCERIES" to "🥬",
        "SEND PACKAGE" to "📦",
        "JOBS" to "💼",
        "PRINTING" to "🖨️"
    )

    val filteredRestaurants = remember(restaurants, searchQuery, selectedCategory) {
        val q = searchQuery.trim().lowercase()
        val cat = selectedCategory?.lowercase()
        restaurants.filter { r ->
            val matchesQuery = q.isBlank() ||
                r.name.lowercase().contains(q) ||
                r.cuisine.lowercase().contains(q) ||
                r.suburb.lowercase().contains(q) ||
                r.city.lowercase().contains(q) ||
                r.menu.any { it.name.lowercase().contains(q) || it.category.lowercase().contains(q) }

            val matchesCategory = cat == null || when (cat) {
                "vegetarian" -> r.menu.any { it.isVegetarian }
                "specials" -> r.menu.any { it.isPopular }
                "injera" -> r.cuisine.lowercase().contains("injera") || r.description.lowercase().contains("injera") || r.menu.any { it.description.lowercase().contains("injera") || it.name.lowercase().contains("injera") }
                else -> r.menu.any { it.category.lowercase().contains(cat) || it.name.lowercase().contains(cat) } ||
                    r.cuisine.lowercase().contains(cat)
            }
            matchesQuery && matchesCategory
        }
    }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(EabayBg),
        contentPadding = PaddingValues(bottom = 80.dp)
    ) {
        // 1. Compact Mobile Top Bar with EABAY Logo & Deliver To
        item {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(EabaySurface)
                    .padding(horizontal = 16.dp, vertical = 12.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(
                            modifier = Modifier
                                .size(36.dp)
                                .clip(RoundedCornerShape(10.dp))
                                .background(EabayNavy),
                            contentAlignment = Alignment.Center
                        ) {
                            Text("E", color = EabayGold, fontWeight = FontWeight.Black, fontSize = 20.sp)
                        }
                        Spacer(modifier = Modifier.width(8.dp))
                        Column {
                            Row {
                                Text("EA", fontWeight = FontWeight.Black, fontSize = 18.sp, color = EabayNavy)
                                Text("B", fontWeight = FontWeight.Black, fontSize = 18.sp, color = EabayGold)
                                Text("AY", fontWeight = FontWeight.Black, fontSize = 18.sp, color = EabayGreen)
                            }
                            Text("The World in Your Hands", fontSize = 9.sp, color = EabayTextSecondary, fontWeight = FontWeight.SemiBold)
                        }
                    }

                    // Live connection indicator
                    Surface(
                        color = if (isBackendConnected) EabayLightGreen else EabayLightAmber,
                        shape = RoundedCornerShape(8.dp),
                        border = BorderStroke(1.dp, if (isBackendConnected) EabayGreen else EabayGold)
                    ) {
                        Text(
                            if (isBackendConnected) "LIVE SYNC" else "OFFLINE CATALOG",
                            color = if (isBackendConnected) EabayGreen else Color(0xFF7A5900),
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Bold,
                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                        )
                    }
                }

                Spacer(modifier = Modifier.height(10.dp))

                // Deliver to Address selector
                Surface(
                    color = EabayBg,
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable { onNavigateService("account") }
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(Icons.Default.LocationOn, contentDescription = null, tint = EabayGreen, modifier = Modifier.size(18.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Text("DELIVER TO", fontSize = 9.sp, color = EabayTextSecondary, fontWeight = FontWeight.Bold)
                            Text(deliveryAddress, fontSize = 12.sp, fontWeight = FontWeight.Bold, color = EabayTextPrimary, maxLines = 1)
                        }
                        Icon(Icons.Default.KeyboardArrowDown, contentDescription = null, tint = EabayTextSecondary)
                    }
                }

                Spacer(modifier = Modifier.height(10.dp))

                // Search Bar
                OutlinedTextField(
                    value = searchQuery,
                    onValueChange = { searchQuery = it },
                    placeholder = { Text("Search Ethiopian food, injera, restaurants...", fontSize = 13.sp) },
                    leadingIcon = { Icon(Icons.Default.Search, contentDescription = null, tint = EabayTextSecondary) },
                    trailingIcon = {
                        if (searchQuery.isNotEmpty()) {
                            IconButton(onClick = { searchQuery = "" }) {
                                Icon(Icons.Default.Close, contentDescription = "Clear search", tint = EabayTextSecondary)
                            }
                        }
                    },
                    shape = RoundedCornerShape(16.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedBorderColor = EabayGreen,
                        unfocusedBorderColor = EabayBorder,
                        focusedContainerColor = EabaySurface,
                        unfocusedContainerColor = EabaySurface
                    ),
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true
                )
            }
        }

        // 2. Cultural Hero Banner Artwork
        item {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 10.dp)
                    .clip(RoundedCornerShape(20.dp))
                    .background(EabayNavy)
            ) {
                AsyncImage(
                    model = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1000",
                    contentDescription = "EABAY Ethiopian & South African Cultural Banner",
                    contentScale = ContentScale.Crop,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(130.dp)
                )
                Box(
                    modifier = Modifier
                        .matchParentSize()
                        .background(Brush.horizontalGradient(
                            listOf(Color.Black.copy(alpha = 0.75f), Color.Transparent)
                        ))
                )
                Column(
                    modifier = Modifier
                        .padding(16.dp)
                        .align(Alignment.CenterStart)
                ) {
                    Text("Authentic Teff & Spices", color = EabayGold, fontWeight = FontWeight.Bold, fontSize = 11.sp)
                    Text("Connecting Ethiopia & South Africa", color = Color.White, fontWeight = FontWeight.Black, fontSize = 16.sp)
                    Text("Rapid 30-min food delivery, shop & courier in SA", color = Color.White.copy(alpha = 0.85f), fontSize = 11.sp)
                }
            }
        }

        // 3. Quick Service Navigation Pills
        item {
            LazyRow(
                contentPadding = PaddingValues(horizontal = 16.dp, vertical = 4.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                items(servicePills) { (name, icon) ->
                    Surface(
                        color = if (name == "FOOD") EabayGreen else EabaySurface,
                        shape = RoundedCornerShape(12.dp),
                        border = BorderStroke(1.dp, if (name == "FOOD") EabayGreen else EabayBorder),
                        modifier = Modifier.clickable { onNavigateService(name.lowercase()) }
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(icon, fontSize = 13.sp)
                            Spacer(modifier = Modifier.width(4.dp))
                            Text(
                                name,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = if (name == "FOOD") Color.White else EabayTextPrimary
                            )
                        }
                    }
                }
            }
        }

        // 4. "What are you craving?" Categories
        item {
            Column(modifier = Modifier.padding(horizontal = 16.dp, vertical = 8.dp)) {
                Text(
                    "WHAT ARE YOU CRAVING?",
                    style = MaterialTheme.typography.titleMedium,
                    color = EabayTextPrimary
                )
                Spacer(modifier = Modifier.height(8.dp))
                LazyRow(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    items(cravingCategories) { (name, icon) ->
                        val isSelected = selectedCategory == name
                        Surface(
                            color = if (isSelected) EabayGreen else EabaySurface,
                            shape = RoundedCornerShape(16.dp),
                            border = BorderStroke(1.dp, if (isSelected) EabayGreen else EabayBorder),
                            modifier = Modifier.clickable {
                                selectedCategory = if (isSelected) null else name
                            }
                        ) {
                            Column(
                                modifier = Modifier
                                    .padding(horizontal = 14.dp, vertical = 10.dp)
                                    .widthIn(min = 60.dp),
                                horizontalAlignment = Alignment.CenterHorizontally
                            ) {
                                Text(icon, fontSize = 22.sp)
                                Spacer(modifier = Modifier.height(4.dp))
                                Text(
                                    name,
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = if (isSelected) Color.White else EabayTextPrimary
                                )
                            }
                        }
                    }
                }
            }
        }

        // 5. Popular Restaurants Header
        item {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 8.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    "POPULAR RESTAURANTS",
                    style = MaterialTheme.typography.titleMedium,
                    color = EabayTextPrimary
                )
                Text(
                    "${filteredRestaurants.size} Available",
                    fontSize = 11.sp,
                    color = EabayTextSecondary,
                    fontWeight = FontWeight.SemiBold
                )
            }
        }

        if (filteredRestaurants.isEmpty()) {
            item {
                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 8.dp),
                    shape = RoundedCornerShape(16.dp),
                    colors = CardDefaults.cardColors(containerColor = EabaySurface),
                    border = BorderStroke(1.dp, EabayBorder)
                ) {
                    Column(modifier = Modifier.padding(20.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                        Text("No matching kitchens found", fontWeight = FontWeight.Bold, color = EabayTextPrimary)
                        Spacer(modifier = Modifier.height(6.dp))
                        TextButton(onClick = {
                            searchQuery = ""
                            selectedCategory = null
                        }) {
                            Text("Reset Search & Filters", color = EabayGreen, fontWeight = FontWeight.Bold)
                        }
                    }
                }
            }
        }

        // 6. Restaurant Cards
        items(filteredRestaurants) { restaurant ->
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 6.dp)
                    .clickable { onSelectRestaurant(restaurant.id) },
                shape = RoundedCornerShape(20.dp),
                colors = CardDefaults.cardColors(containerColor = EabaySurface),
                border = BorderStroke(1.dp, EabayBorder)
            ) {
                Column {
                    Box(modifier = Modifier.fillMaxWidth().height(150.dp)) {
                        AsyncImage(
                            model = restaurant.bannerUrl,
                            contentDescription = restaurant.name,
                            contentScale = ContentScale.Crop,
                            modifier = Modifier.fillMaxSize()
                        )
                        Surface(
                            color = if (restaurant.isOpen) EabayGreen else Color.Gray,
                            shape = RoundedCornerShape(8.dp),
                            modifier = Modifier.padding(10.dp).align(Alignment.TopEnd)
                        ) {
                            Text(
                                if (restaurant.isOpen) "OPEN" else "CLOSED",
                                color = Color.White,
                                fontSize = 9.sp,
                                fontWeight = FontWeight.Bold,
                                modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                            )
                        }
                    }

                    Column(modifier = Modifier.padding(14.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(restaurant.name, fontWeight = FontWeight.Black, fontSize = 16.sp, color = EabayTextPrimary)
                                if (restaurant.nameAmharic != null) {
                                    Text(restaurant.nameAmharic, fontSize = 12.sp, color = EabayNavy, fontWeight = FontWeight.Bold)
                                }
                            }
                            Surface(
                                color = EabayLightAmber,
                                shape = RoundedCornerShape(8.dp)
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 6.dp, vertical = 3.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Icon(Icons.Default.Star, contentDescription = null, tint = EabayGold, modifier = Modifier.size(14.dp))
                                    Spacer(modifier = Modifier.width(3.dp))
                                    Text("${restaurant.rating}", fontWeight = FontWeight.Black, fontSize = 12.sp, color = Color(0xFF7A5900))
                                }
                            }
                        }

                        Spacer(modifier = Modifier.height(4.dp))
                        Text(restaurant.cuisine, fontSize = 12.sp, color = EabayTextSecondary)
                        Spacer(modifier = Modifier.height(8.dp))

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                "⚡ ${restaurant.deliveryTimeMinutes} • R${restaurant.deliveryFee.toInt()} Delivery",
                                fontSize = 11.sp,
                                color = EabayTextSecondary,
                                fontWeight = FontWeight.SemiBold
                            )

                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                Button(
                                    onClick = {
                                        val cleanNum = restaurant.whatsappNumber.replace("[^0-9]".toRegex(), "")
                                        val url = "https://wa.me/$cleanNum?text=${Uri.encode("Hello ${restaurant.name}, I would like to order via EABAY")}"
                                        context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
                                    },
                                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF25D366)),
                                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                                    shape = RoundedCornerShape(8.dp),
                                    modifier = Modifier.height(32.dp)
                                ) {
                                    Text("WhatsApp", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color.White)
                                }

                                OutlinedButton(
                                    onClick = {
                                        context.startActivity(Intent(Intent.ACTION_DIAL, Uri.parse("tel:${restaurant.phoneNumber}")))
                                    },
                                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                                    shape = RoundedCornerShape(8.dp),
                                    modifier = Modifier.height(32.dp)
                                ) {
                                    Text("Call", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = EabayNavy)
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
