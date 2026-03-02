import React, { useEffect, useState } from "react";
import "./ProductModal.css";

export default function ProductModal({ open, initialProduct, onClose, onSubmit }) {
  const [form, setForm] = useState({
    name: "", category: "", description: "",
    price: "", stock: "", rating: "", image: ""
  });

  useEffect(() => {
    if (!open) return;
    setForm(initialProduct || {
      name:"", category:"", description:"",
      price:"", stock:"", rating:"", image:""
    });
  }, [open, initialProduct]);

  if (!open) return null;

  const handleChange = (e) =>
    setForm({...form, [e.target.name]: e.target.value});

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      price:Number(form.price),
      stock:Number(form.stock),
      rating:Number(form.rating)
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>{initialProduct ? "Редактировать товар" : "Добавить товар"}</h2>
        <form onSubmit={handleSubmit}>
          <input name="name" placeholder="Название" value={form.name} onChange={handleChange} required/>
          <input name="category" placeholder="Категория" value={form.category} onChange={handleChange} required/>
          <input name="description" placeholder="Описание" value={form.description} onChange={handleChange}/>
          <input name="price" placeholder="Цена" type="number" value={form.price} onChange={handleChange} required/>
          <input name="stock" placeholder="Количество" type="number" value={form.stock} onChange={handleChange} required/>
          <input name="rating" placeholder="Рейтинг" type="number" step="0.1" value={form.rating} onChange={handleChange}/>
          <input name="image" placeholder="URL фото" value={form.image} onChange={handleChange}/>
          <div className="modal-buttons">
            <button type="submit">Сохранить</button>
            <button type="button" onClick={onClose}>Отмена</button>
          </div>
        </form>
      </div>
    </div>
  );
}