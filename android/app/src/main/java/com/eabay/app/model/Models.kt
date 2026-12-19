package com.eabay.app.model

data class MenuItem(
    val id: String,
    val name: String,
    val nameAmharic: String? = null,
    val description: String,
    val price: Double,
    val imageUrl: String,
    val category: String,
    val isVegetarian: Boolean = false,
    val isPopular: Boolean = false,
    val preparationTimeMins: Int = 20
)

data class RestaurantPaymentAccounts(
    val shop2shopMerchantCode: String? = null,
    val kazangCode: String? = null,
    val flashCode: String? = null,
    val bankName: String? = null,
    val bankAccountNumber: String? = null,
    val bankBranchCode: String? = null,
    val bankAccountName: String? = null,
    val cashEnabled: Boolean = true
)

data class Restaurant(
    val id: String,
    val name: String,
    val nameAmharic: String? = null,
    val cuisine: String,
    val rating: Double,
    val reviewsCount: Int,
    val deliveryTimeMinutes: String,
    val deliveryFee: Double,
    val minimumOrder: Double,
    val isOpen: Boolean = true,
    val suburb: String,
    val city: String,
    val province: String,
    val address: String,
    val phoneNumber: String,
    val whatsappNumber: String,
    val logoUrl: String,
    val bannerUrl: String,
    val description: String,
    val supportsDelivery: Boolean = true,
    val supportsTakeaway: Boolean = true,
    val supportsEatIn: Boolean = true,
    val paymentAccounts: RestaurantPaymentAccounts = RestaurantPaymentAccounts(),
    val menu: List<MenuItem> = emptyList()
)

data class CartItem(
    val menuItem: MenuItem,
    val restaurantId: String,
    val restaurantName: String,
    var quantity: Int = 1,
    val specialInstructions: String = ""
)

enum class OrderType {
    DELIVERY,
    TAKEAWAY,
    EAT_IN
}

enum class OrderStatus {
    ORDER_PLACED,
    PAYMENT_SUBMITTED,
    RESTAURANT_CONFIRMED,
    PREPARING,
    READY_FOR_PICKUP,
    RIDER_ASSIGNED,
    PICKED_UP,
    ON_THE_WAY,
    DELIVERED,
    CANCELLED
}

enum class PaymentStatus {
    PAYMENT_REQUIRED,
    PAYMENT_SUBMITTED,
    PROOF_SUBMITTED,
    PENDING_RESTAURANT_VERIFICATION,
    PAYMENT_VERIFIED,
    PAYMENT_REJECTED
}

data class Order(
    val id: String,
    val orderNumber: String,
    val restaurantId: String,
    val restaurantName: String,
    val restaurantWhatsapp: String,
    val customerName: String,
    val customerPhone: String,
    val customerAddress: String,
    val items: List<CartItem>,
    val subtotal: Double,
    val deliveryFee: Double,
    val tip: Double,
    val total: Double,
    val orderType: OrderType = OrderType.DELIVERY,
    val status: OrderStatus = OrderStatus.ORDER_PLACED,
    val paymentMethod: String,
    val paymentStatus: PaymentStatus = PaymentStatus.PENDING_RESTAURANT_VERIFICATION,
    val paymentReference: String = "",
    val paymentProofUrl: String? = null,
    val paymentProofNote: String? = null,
    val estimatedTimeMinutes: String = "30-45 mins",
    val deliveryPin: String = "4821",
    val driverName: String? = null,
    val driverPhone: String? = null,
    val driverVehicle: String? = null,
    val createdAt: Long = System.currentTimeMillis()
)

data class UserSession(
    val uid: String,
    val email: String,
    val displayName: String,
    val phone: String = "",
    val role: String = "customer",
    val idToken: String = "",
    val refreshToken: String = "",
    val defaultAddress: String = "120 Oxford Rd, Rosebank, Johannesburg"
)

data class JobPosting(
    val id: String,
    val title: String,
    val company: String,
    val location: String,
    val salary: String,
    val type: String,
    val description: String
)
