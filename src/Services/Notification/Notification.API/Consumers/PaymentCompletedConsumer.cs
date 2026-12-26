using Hotel.Contracts;
using MassTransit;

namespace Notification.API.Consumers;

public class PaymentCompletedConsumer : IConsumer<PaymentCompletedEvent>
{
    private readonly ILogger<PaymentCompletedConsumer> _logger;

    public PaymentCompletedConsumer(ILogger<PaymentCompletedConsumer> logger)
    {
        _logger = logger;
    }

    public Task Consume(ConsumeContext<PaymentCompletedEvent> context)
    {
        var msg = context.Message;

        // Simulated Email / SMS confirmation (₹0 budget friendly)
       _logger.LogInformation(
            "[NOTIFICATION - EMAIL/SMS] Payment Confirmed! BookingId: {BookingId} | OrderId: {OrderId} | Amount: INR {Amount} | Method: {Method} | PaidAt: {PaidAt:u}",
            msg.BookingId,
            msg.OrderId,
            msg.Amount,
            msg.Method,
            msg.PaidAtUtc);

        return Task.CompletedTask;
    }
}
