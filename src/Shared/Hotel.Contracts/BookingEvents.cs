namespace Hotel.Contracts;

public record PaymentCompletedEvent(
    int BookingId,
    string OrderId,
    decimal Amount,
    string Method,
    DateTime PaidAtUtc
);

public record RoomServiceOrderedEvent(
    int OrderId,
    int BookingId,
    string ItemName,
    decimal Price,
    DateTime OrderedAtUtc
);
