import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import EmptyState from "../components/EmptyState.jsx";

export default function NotFoundPage() {
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = "Страница не найдена — Lumen";
  }, []);

  return (
    <section className="section">
      <div className="container">
        <nav className="breadcrumbs" aria-label="Хлебные крошки">
          <ol className="breadcrumbs__list">
            <li className="breadcrumbs__item">
              <Link to="/">Главная</Link>
            </li>
            <li className="breadcrumbs__item">
              <span className="breadcrumbs__current" aria-current="page">
                Страница не найдена
              </span>
            </li>
          </ol>
        </nav>

        <div className="page-head">
          <h1 className="page-head__title">404</h1>
          <p className="page-head__text">
            Такого адреса в Lumen нет: возможно, страница переехала или ссылка
            устарела.
          </p>
        </div>

        <EmptyState
          title="Страница не найдена"
          text={`Маршрут «${pathname}» не существует. Вернитесь в каталог или на главную страницу.`}
        >
          <Link className="button" to="/catalog">
            Перейти в каталог
          </Link>
          <Link className="button button--secondary" to="/">
            На главную
          </Link>
        </EmptyState>
      </div>
    </section>
  );
}
