using Hotel.Contracts;
using MassTransit;

namespace Notification.API.Consumers;

public class RoomServiceOrderedConsumer : IConsumer<RoomServiceOrderedEvent>
{
    private readonly ILogger<RoomServiceOrderedConsumer> _logger;

    public RoomServiceOrderedConsumer(ILogger<RoomServiceOrderedConsumer> logger)
    {
        _logger = logger;
    }

    public Task Consume(ConsumeContext<RoomServiceOrderedEvent> context)
    {
        var msg = context.Message;

         _logger.LogInformation(
            "[NOTIFICATION - KITCHEN & GUEST] Room Service Ordered! OrderId: {OrderId} | BookingId: {BookingId} | Item: {ItemName} | Price: INR {Price} | OrderedAt: {OrderedAt:u}",
            msg.OrderId,
            msg.BookingId,
            msg.ItemName,
            msg.Price,
            msg.OrderedAtUtc);
            
        return Task.CompletedTask;
    }
}
