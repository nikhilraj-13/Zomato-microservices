const { getChannel, QUEUE } = require("./connection");

/**
 * Publishes an order lifecycle event to RabbitMQ when connected.
 */
const publishOrderEvent = (event) => {
  const channel = getChannel();

  if (!channel) {
    console.warn("RabbitMQ channel not ready; skipping event:", event.type);
    return;
  }

  channel.sendToQueue(
    QUEUE,
    Buffer.from(JSON.stringify(event)),
    {
      persistent: true
    }
  );

  console.log("RabbitMQ event published:", event.type);
};

module.exports = publishOrderEvent;
