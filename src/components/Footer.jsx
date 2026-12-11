import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__grid">
          <div>
            <h2 className="site-footer__title">Lumen</h2>
            <p className="site-footer__text">
              SPA-каталог настольных ламп для дома и работы. Учебный проект
              по React.
            </p>
          </div>
          <div>
            <h2 className="site-footer__title">Разделы</h2>
            <ul className="site-footer__list">
              <li>
                <Link className="site-footer__link" to="/">
                  Главная
                </Link>
              </li>
              <li>
                <Link className="site-footer__link" to="/catalog">
                  Каталог
                </Link>
              </li>
              <li>
                <Link className="site-footer__link" to="/cart">
                  Корзина
                </Link>
              </li>
              <li>
                <Link className="site-footer__link" to="/order">
                  Оформить заказ
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="site-footer__title">Контакты</h2>
            <ul className="site-footer__list">
              <li>
                <a className="site-footer__link" href="mailto:study@example.ru">
                  study@example.ru
                </a>
              </li>
              <li>
                <a className="site-footer__link" href="tel:+79000000000">
                  +7 900 000-00-00
                </a>
              </li>
              <li>
                <Link className="site-footer__link" to="/order">
                  Оставить заявку
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <p className="site-footer__bottom">
          © 2026 Lumen. Учебный проект. Ларионов Роман Алексеевич, ЭФБО-15-25.
        </p>
      </div>
    </footer>
  );
}
