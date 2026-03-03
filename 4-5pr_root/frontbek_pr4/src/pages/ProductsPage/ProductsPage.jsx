import React, { useEffect, useState } from "react";
import "./ProductsPage.scss";
import ProductsList from "../../components/ProductsList";
import ProductModal from "../../components/ProductModal";
import { api } from "../../api";

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  useEffect(() => { loadProducts(); }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await api.getProducts();
      setProducts(data);
    } catch {
      alert("Ошибка загрузки");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Удалить товар?")) return;
    try {
      await api.deleteProduct(id);
      setProducts(prev => prev.filter(p => p.id !== id));
      alert("Товар удален");
    } catch (error) {
      console.error("Ошибка удаления:", error);
      alert("Ошибка при удалении товара: " + error.message);
    }
  };

  const handleSubmit = async (data) => {
    try {
      if (editingProduct) {
        const updated = await api.updateProduct(editingProduct.id, data);
        setProducts(prev => prev.map(p => p.id === editingProduct.id ? updated : p));
        alert("Товар обновлен");
      } else {
        const created = await api.createProduct(data);
        setProducts(prev => [...prev, created]);
        alert("Товар добавлен");
      }
      setModalOpen(false);
      setEditingProduct(null);
    } catch (error) {
      console.error("Ошибка при сохранении:", error);
      alert("Ошибка при сохранении товара: " + error.message);
    }
  };

  return (
    <div className="page">
      <h1>Tech Store</h1>
      <button className="btn btn--add" onClick={() => setModalOpen(true)}>+ Добавить товар</button>

      {loading
        ? <div>Загрузка...</div>
        : <ProductsList
            products={products}
            onEdit={(p) => { setEditingProduct(p); setModalOpen(true); }}
            onDelete={handleDelete}
          />
      }

      <ProductModal
        open={modalOpen}
        initialProduct={editingProduct}
        onClose={() => { setModalOpen(false); setEditingProduct(null); }}
        onSubmit={handleSubmit}
      />
    </div>
  );
}