const { getChannel, QUEUE } = require("./connection");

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
