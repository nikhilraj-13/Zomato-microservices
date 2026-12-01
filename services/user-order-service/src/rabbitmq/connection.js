const amqp = require("amqplib");

let channel = null;

const QUEUE = "order_events";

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

const getChannel = () => channel;

module.exports = {
  connectRabbitMQ,
  getChannel,
  QUEUE
};
