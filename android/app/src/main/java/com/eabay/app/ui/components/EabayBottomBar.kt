package com.eabay.app.ui.components

import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AccountCircle
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Receipt
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.ShoppingCart
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import com.eabay.app.navigation.Screen
import com.eabay.app.theme.*

@Composable
fun EabayBottomBar(
    currentRoute: String?,
    cartCount: Int,
    onNavigate: (String) -> Unit
) {
    val items = listOf(
        Screen.Home to Icons.Default.Home,
        Screen.Search to Icons.Default.Search,
        Screen.Orders to Icons.Default.Receipt,
        Screen.Cart to Icons.Default.ShoppingCart,
        Screen.Account to Icons.Default.AccountCircle
    )

    NavigationBar(
        containerColor = EabaySurface,
        tonalElevation = 8.dp
    ) {
        items.forEach { (screen, icon) ->
            val isSelected = currentRoute == screen.route
            NavigationBarItem(
                selected = isSelected,
                onClick = { onNavigate(screen.route) },
                icon = {
                    if (screen == Screen.Cart && cartCount > 0) {
                        BadgedBox(
                            badge = {
                                Badge(containerColor = EabayGreen) {
                                    Text("$cartCount", color = Color.White)
                                }
                            }
                        ) {
                            Icon(icon, contentDescription = screen.title)
                        }
                    } else {
                        Icon(icon, contentDescription = screen.title)
                    }
                },
                label = { Text(screen.title, style = MaterialTheme.typography.labelSmall) },
                colors = NavigationBarItemDefaults.colors(
                    selectedIconColor = EabayGreen,
                    selectedTextColor = EabayGreen,
                    unselectedIconColor = EabayTextSecondary,
                    unselectedTextColor = EabayTextSecondary,
                    indicatorColor = EabayLightGreen
                )
            )
        }
    }
}
