const router = require("express").Router();
const Product = require("../models/product");

router.get("/", async (req, res) => {
  const { category, search } = req.query;
  const filter = {};
  if (category) filter.category = category;
  if (search) filter.name = { $regex: search, $options: "i" };

  const products = await Product.find(filter).sort({ _id: -1 });
  const categories = await Product.distinct("category");

  res.render("index", { products, categories, activeCategory: category || "" });
});

router.get("/product/:id", async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.redirect("/");
  res.render("product", { product });
});

module.exports = router;
