// src/App.js
import React, { useEffect, useState } from "react";
import axios from "axios";

const API_BASE_URL = "http://localhost:5001"; // <-- backend URL

function App() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    name: "",
    price: "",
    description: "",
    category: "",
    image: "",   // <-- image URL
  });

  // GET all products
  const fetchProducts = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/products`);
      setProducts(res.data);
    } catch (err) {
      console.error("Error fetching products:", err);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // POST new product
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await axios.post(`${API_BASE_URL}/products`, form);
      // clear the form
      setForm({
        name: "",
        price: "",
        description: "",
        category: "",
        image: "",
      });
      fetchProducts();
    } catch (err) {
      console.error("Error adding product:", err);
    }
  };

  // DELETE product
  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_BASE_URL}/products/${id}`);
      fetchProducts();
    } catch (err) {
      console.error("Error deleting product:", err);
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>Add Product</h1>

      {/* ADD PRODUCT FORM */}
      <form onSubmit={handleSubmit} style={{ marginBottom: "20px" }}>
        <input
          type="text"
          name="name"
          placeholder="Product Name"
          value={form.name}
          onChange={handleChange}
          required
        />
        <input
          type="number"
          name="price"
          placeholder="Price"
          value={form.price}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="description"
          placeholder="Description"
          value={form.description}
          onChange={handleChange}
        />
        <input
          type="text"
          name="category"
          placeholder="Category"
          value={form.category}
          onChange={handleChange}
        />
        <input
          type="text"
          name="image"
          placeholder="Image URL (optional)"
          value={form.image}
          onChange={handleChange}
        />
        <button type="submit">Add</button>
      </form>

      {/* PRODUCTS TABLE */}
      <h2>Products Table</h2>
      <table border="1" cellPadding="8" width="100%">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Price</th>
            <th>Description</th>
            <th>Category</th>
            <th>Image?</th>
            <th>Delete</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td>{p.name}</td>
              <td>{p.price}</td>
              <td>{p.description}</td>
              <td>{p.category}</td>
              <td>{p.image ? "Has image" : "No image"}</td>
              <td>
                <button onClick={() => handleDelete(p.id)}>X</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* PRODUCT CARDS */}
      <h2>Product Cards</h2>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "20px" }}>
        {products.map((p) => (
          <div
            key={p.id}
            style={{
              border: "1px solid #ccc",
              padding: "16px",
              width: "260px",
            }}
          >
            {/* show image if exists */}
            {p.image && (
              <img
                src={p.image}
                alt={p.name}
                style={{
                  width: "100%",
                  height: "160px",
                  objectFit: "cover",
                  marginBottom: "10px",
                }}
              />
            )}
            <h3>{p.name}</h3>
            <p>Price: {p.price}</p>
            <p>Category: {p.category}</p>
            <p>{p.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
