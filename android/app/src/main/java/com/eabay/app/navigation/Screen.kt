package com.eabay.app.navigation

sealed class Screen(val route: String, val title: String) {
    object Home : Screen("home", "Home")
    object Search : Screen("search", "Search")
    object Orders : Screen("orders", "Orders")
    object Cart : Screen("cart", "Cart")
    object Account : Screen("account", "Account")
    object RestaurantDetail : Screen("restaurant/{restaurantId}", "Restaurant") {
        fun createRoute(restaurantId: String) = "restaurant/$restaurantId"
    }
    object OrderTracking : Screen("tracking/{orderId}", "Track Order") {
        fun createRoute(orderId: String) = "tracking/$orderId"
    }
    object RestaurantDashboard : Screen("restaurant_dashboard", "Restaurant Portal")
    object RiderDashboard : Screen("rider_dashboard", "Rider Portal")
    object SellerDashboard : Screen("seller_dashboard", "Seller Portal")
    object AdminDashboard : Screen("admin_dashboard", "Admin HQ")
    object RegisterRestaurant : Screen("register_restaurant", "Register Restaurant")
    object RegisterRider : Screen("register_rider", "Register Rider")
    object RegisterSeller : Screen("register_seller", "Register Seller")
    object SendPackage : Screen("send_package", "Send Package")
    object Printing : Screen("printing", "Printing Hub")
    object Jobs : Screen("jobs", "Jobs Board")
}
