import Map "mo:core/Map";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Order "mo:core/Order";
import Text "mo:core/Text";
import Float "mo:core/Float";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Initialize the access control system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  type RideType = {
    #bike;
    #auto;
    #cab;
  };

  type BookingStatus = {
    #searching;
    #driverAssigned;
    #onTheWay;
    #arrived;
    #completed;
    #cancelled;
  };

  type DriverProfile = {
    name : Text;
    rating : Float;
    vehicleNumber : Text;
    vehicleType : RideType;
  };

  type UserProfile = {
    name : Text;
    walletBalance : Float;
    rideCount : Nat;
  };

  type Booking = {
    bookingId : Nat;
    user : Principal;
    pickupLocation : Text;
    dropLocation : Text;
    rideType : RideType;
    estimatedFare : Float;
    status : BookingStatus;
    driver : ?DriverProfile;
    timestamp : Time.Time;
  };

  module Booking {
    public func compareByBookingId(a : Booking, b : Booking) : Order.Order {
      Nat.compare(a.bookingId, b.bookingId);
    };
  };

  var nextBookingId = 1;
  let userProfiles = Map.empty<Principal, UserProfile>();
  let bookings = Map.empty<Nat, Booking>();

  let drivers = [
    {
      name = "John Doe";
      rating = 4.8;
      vehicleNumber = "MH12AB1234";
      vehicleType = #bike;
    },
    {
      name = "Jane Smith";
      rating = 4.7;
      vehicleNumber = "MH12CD5678";
      vehicleType = #auto;
    },
    {
      name = "Mike Johnson";
      rating = 4.9;
      vehicleNumber = "MH12EF9101";
      vehicleType = #cab;
    },
  ];

  // Required: Get caller's own profile
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  // Required: Save caller's own profile
  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Required: Get any user's profile (with authorization)
  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  // Create user profile - users only
  public shared ({ caller }) func createUserProfile(name : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create profiles");
    };

    switch (userProfiles.get(caller)) {
      case (?_) { Runtime.trap("User profile already exists") };
      case (null) {
        let profile : UserProfile = {
          name;
          walletBalance = 0.0;
          rideCount = 0;
        };
        userProfiles.add(caller, profile);
      };
    };
  };

  // Estimate fare - any authenticated user (including guests for browsing)
  public query ({ caller }) func estimateFare(rideType : RideType, _pickupLocation : Text, _dropLocation : Text) : async Float {
    // No authorization check - public information for fare estimation
    let baseFare = switch (rideType) {
      case (#bike) { 20.0 };
      case (#auto) { 30.0 };
      case (#cab) { 50.0 };
    };
    baseFare;
  };

  // Create booking - users only
  public shared ({ caller }) func createBooking(pickupLocation : Text, dropLocation : Text, rideType : RideType) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create bookings");
    };

    let estimatedFare = await estimateFare(rideType, pickupLocation, dropLocation);
    let availableDrivers = drivers.filter(
      func(driver) {
        driver.vehicleType == rideType;
      }
    );

    if (availableDrivers.size() == 0) {
      Runtime.trap("No available drivers for selected ride type");
    };

    // No pattern matching needed, directly use the first driver.
    let driver = availableDrivers[0];
    let newBooking : Booking = {
      bookingId = nextBookingId;
      user = caller;
      pickupLocation;
      dropLocation;
      rideType;
      estimatedFare;
      status = #driverAssigned;
      driver = ?driver;
      timestamp = Time.now();
    };

    bookings.add(nextBookingId, newBooking);
    nextBookingId += 1;
    newBooking.bookingId;
  };

  // Get booking - owner or admin only
  public query ({ caller }) func getBooking(bookingId : Nat) : async Booking {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view bookings");
    };

    switch (bookings.get(bookingId)) {
      case (null) { Runtime.trap("Booking not found") };
      case (?booking) {
        // Only the booking owner or admin can view the booking
        if (booking.user != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: You can only view your own bookings");
        };
        booking;
      };
    };
  };

  // Get ride history - users only, own history
  public query ({ caller }) func getRideHistory() : async [Booking] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view ride history");
    };

    let userBookings = bookings.values().toArray().filter(
      func(booking) {
        booking.user == caller and booking.status == #completed;
      }
    );
    userBookings.sort(Booking.compareByBookingId);
  };

  // Cancel booking - owner only
  public shared ({ caller }) func cancelBooking(bookingId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can cancel bookings");
    };

    switch (bookings.get(bookingId)) {
      case (null) { Runtime.trap("Booking not found") };
      case (?booking) {
        if (booking.user != caller) {
          Runtime.trap("Unauthorized: You can only cancel your own bookings");
        };

        if (booking.status == #completed or booking.status == #cancelled) {
          Runtime.trap("Booking cannot be cancelled");
        };

        let updatedBooking = {
          booking with
          status = #cancelled;
        };

        bookings.add(bookingId, updatedBooking);
      };
    };
  };
};
