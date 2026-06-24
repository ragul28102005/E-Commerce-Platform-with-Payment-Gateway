const express = require("express");
const jwt = require("jsonwebtoken");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

const SECRET = "ecommerce_secret_key";

// Mock Database
const users = [
  { id: 1, email: "admin@gmail.com", password: "123456" }
];

const products = [
  { id: 1, name: "Laptop", price: 50000 },
  { id: 2, name: "Mobile", price: 20000 },
  { id: 3, name: "Headphones", price: 2000 }
];

let cart = [];
let orders = [];

// JWT Middleware
function verifyToken(req, res, next) {
  const token = req.headers.authorization;

  if (!token) {
    return res.status(401).json({ message: "Token Required" });
  }

  try {
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ message: "Invalid Token" });
  }
}

// Home
app.get("/", (req, res) => {
  res.send("E-Commerce Platform API Running");
});

// Login
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  const user = users.find(
    u => u.email === email && u.password === password
  );

  if (!user) {
    return res.status(401).json({
      message: "Invalid Credentials"
    });
  }

  const token = jwt.sign(
    { id: user.id, email: user.email },
    SECRET,
    { expiresIn: "1h" }
  );

  res.json({ token });
});

// Products
app.get("/products", (req, res) => {
  res.json(products);
});

// Add to Cart
app.post("/cart", verifyToken, (req, res) => {
  const { productId } = req.body;

  const product = products.find(
    p => p.id === productId
  );

  if (!product) {
    return res.status(404).json({
      message: "Product Not Found"
    });
  }

  cart.push(product);

  res.json({
    message: "Added To Cart",
    cart
  });
});

// View Cart
app.get("/cart", verifyToken, (req, res) => {
  res.json(cart);
});

// Mock Payment
app.post("/payment", verifyToken, (req, res) => {

  const total = cart.reduce(
    (sum, item) => sum + item.price,
    0
  );

  const order = {
    orderId: orders.length + 1,
    user: req.user.email,
    items: [...cart],
    total,
    status: "PAID"
  };

  orders.push(order);

  cart = [];

  res.json({
    message: "Payment Successful",
    order
  });
});

// Orders
app.get("/orders", verifyToken, (req, res) => {
  res.json(orders);
});

app.listen(5000, () => {
  console.log("Server Running On Port 5000");
});
