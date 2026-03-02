import React from "react";

export default function ProductItem({ product, onEdit, onDelete }) {
  return (
    <div style={{border:"1px solid #ccc",padding:10,marginBottom:10}}>
      <h3>{product.name}</h3>
      <p>{product.category}</p>
      <p>{product.description}</p>
      <p>Цена: ${product.price}</p>
      <p>Склад: {product.stock}</p>
      <p>⭐ {product.rating}</p>
      <button onClick={() => onEdit(product)}>Редактировать</button>
      <button onClick={() => onDelete(product.id)}>Удалить</button>
    </div>
  );
}