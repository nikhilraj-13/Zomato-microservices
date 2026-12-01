const amqp = require("amqplib");

let channel = null;

const QUEUE = "order_events";

/**
 * Connects to RabbitMQ and asserts the durable order_events queue.
 * Logs a warning and leaves channel null if RabbitMQ is unavailable.
 */
const connectRabbitMQ = async () => {
  try {
    const connection = await amqp.connect(process.env.RABBITMQ_URL);
    channel = await connection.createChannel();

    await channel.assertQueue(QUEUE, {
      durable: true
    });

    console.log("User Order Service connected to RabbitMQ");
  } catch (error) {
    channel = null;
    console.warn(
      "RabbitMQ not available (User Order Service continuing without broker):",
      error.message
    );
  }
};

/**
 * Returns the active RabbitMQ channel, or null if not connected.
 */
const getChannel = () => channel;

module.exports = {
  connectRabbitMQ,
  getChannel,
  QUEUE
};
