import Map "mo:core/Map";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Initialize the access control system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile Type
  public type UserProfile = {
    name : Text;
    email : Text;
    phone : Text;
  };

  type Product = {
    id : Nat;
    name : Text;
    category : { #medicine; #equipment };
    description : Text;
    price : Nat;
    discount : ?Nat;
    inStock : Bool;
  };

  type CartItem = {
    productId : Nat;
    quantity : Nat;
  };

  type Order = {
    id : Nat;
    customerId : Principal;
    customer : Text;
    contactInfo : Text;
    deliveryAddress : Text;
    items : [CartItem];
    totalAmount : Nat;
    status : { #new; #confirmed; #shipped; #completed; #cancelled };
  };

  let userProfiles = Map.empty<Principal, UserProfile>();
  let products = Map.empty<Nat, Product>();
  let carts = Map.empty<Principal, List.List<CartItem>>();
  let orders = Map.empty<Nat, Order>();

  var orderIdCounter = 0;

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Product Management (Admin Only)
  public shared ({ caller }) func addProduct(
    name : Text,
    category : { #medicine; #equipment },
    description : Text,
    price : Nat,
    discount : ?Nat,
    stock : Bool,
  ) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add products");
    };

    let productId = products.size() + 1;
    let product : Product = {
      id = productId;
      name;
      category;
      description;
      price;
      discount;
      inStock = stock;
    };
    products.add(productId, product);
    productId;
  };

  // Admin-only method to update a product's in-stock status
  public shared ({ caller }) func updateProductStock(
    productId : Nat,
    inStock : Bool,
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update stock status");
    };

    switch (products.get(productId)) {
      case (?product) {
        let updatedProduct : Product = { product with inStock };
        products.add(productId, updatedProduct);
      };
      case (null) {
        Runtime.trap("Product does not exist");
      };
    };
  };

  // Public Product Browsing (No authentication required)
  public query func getProduct(productId : Nat) : async Product {
    switch (products.get(productId)) {
      case (?product) { product };
      case (null) {
        Runtime.trap("Product does not exist");
      };
    };
  };

  public query func getAllProducts() : async [Product] {
    products.values().toArray();
  };

  public query func getOffers() : async [Product] {
    let offerList = List.empty<Product>();
    for ((_, product) in products.entries()) {
      if (product.discount != null) {
        offerList.add(product);
      };
    };
    offerList.toArray();
  };

  // Cart Management (Authenticated Users)
  public query ({ caller }) func getCart() : async [CartItem] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view cart");
    };
    switch (carts.get(caller)) {
      case (?cart) { cart.toArray() };
      case (null) { [] };
    };
  };

  public shared ({ caller }) func addToCart(productId : Nat, quantity : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add to cart");
    };
    switch (products.get(productId)) {
      case (null) {
        Runtime.trap("Cannot add non-existing product to cart");
      };
      case (_) {
        let currentCart = switch (carts.get(caller)) {
          case (null) { List.empty<CartItem>() };
          case (?cart) { cart };
        };

        currentCart.add({ productId; quantity });
        carts.add(caller, currentCart);
      };
    };
  };

  // Order Management
  public shared ({ caller }) func placeOrder(
    customer : Text,
    contactInfo : Text,
    deliveryAddress : Text,
  ) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can place orders");
    };

    let cart = switch (carts.get(caller)) {
      case (null) {
        Runtime.trap("Cannot place an order with an empty cart");
      };
      case (?cart) { cart };
    };

    var totalAmount = 0;
    for (item in cart.values()) {
      switch (products.get(item.productId)) {
        case (?product) {
          let price = switch (product.discount) {
            case (null) { product.price };
            case (?discount) { product.price - discount };
          };
          totalAmount += price * item.quantity;
        };
        case (null) {};
      };
    };

    orderIdCounter += 1;
    let orderId = orderIdCounter;
    let order : Order = {
      id = orderId;
      customerId = caller;
      customer;
      contactInfo;
      deliveryAddress;
      items = cart.toArray();
      totalAmount;
      status = #new;
    };

    orders.add(orderId, order);
    carts.remove(caller);
    orderId;
  };

  public query ({ caller }) func getOrder(orderId : Nat) : async Order {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view orders");
    };

    switch (orders.get(orderId)) {
      case (?order) {
        // Users can only view their own orders, admins can view all
        if (order.customerId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own orders");
        };
        order;
      };
      case (null) {
        Runtime.trap("Order does not exist");
      };
    };
  };

  public query ({ caller }) func getMyOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view orders");
    };

    let myOrders = List.empty<Order>();
    for ((_, order) in orders.entries()) {
      if (order.customerId == caller) {
        myOrders.add(order);
      };
    };
    myOrders.toArray();
  };

  public shared ({ caller }) func updateOrderStatus(
    orderId : Nat,
    status : { #new; #confirmed; #shipped; #completed; #cancelled },
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update order status");
    };

    switch (orders.get(orderId)) {
      case (?order) {
        let updatedOrder : Order = { order with status };
        orders.add(orderId, updatedOrder);
      };
      case (null) {
        Runtime.trap("Order does not exist");
      };
    };
  };

  public query ({ caller }) func getAllOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all orders");
    };
    orders.values().toArray();
  };
};
