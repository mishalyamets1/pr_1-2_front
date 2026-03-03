
export default function ProductItem({ product, onEdit, onDelete }) {
 

  return (
    <div className="card">
      <div className="card__img">
        
          <img src={product.image} alt={product.name} />
          
        
      </div>
      <div className="card__body">
        <span className="card__category">{product.category}</span>
        <h3 className="card__name">{product.name}</h3>
        <p className="card__desc">{product.description}</p>
        <div className="card__meta">
          <span className="card__rating">⭐ {product.rating}</span>
          <span className="card__stock">На складе: {product.stock}</span>
        </div>
        <div className="card__price">${product.price}</div>
        <div className="card__actions">
          <button className="btn btn--primary" onClick={() => onEdit(product)}>Редактировать</button>
          <button className="btn btn--danger" onClick={() => onDelete(product.id)}>Удалить</button>
        </div>
      </div>
    </div>
  );
}