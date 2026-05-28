"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Bell,
  Compass,
  MessageCircle,
  Plug,
  Search,
  Shield,
  Snowflake,
  Sprout,
  Wrench,
} from "lucide-react";
import { Logo } from "@/components/Logo/Logo";
import { apiGet } from "@/lib/api";
import { AuthUser, clearToken, getToken } from "@/lib/auth";
import styles from "./page.module.css";

const services = [
  { label: "Elétrica", icon: Plug },
  { label: "Hidráulica", icon: Wrench },
  { label: "Limpeza", icon: Sprout },
  { label: "Reformas", icon: Compass },
  { label: "Jardinagem", icon: Sprout },
  { label: "Ar cond.", icon: Snowflake },
];

export default function InicioPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    apiGet<AuthUser>("/auth/me", token)
      .then(setUser)
      .catch(() => {
        clearToken();
        router.replace("/login");
      });
  }, [router]);

  function handleLogout() {
    clearToken();
    router.replace("/login");
  }

  const initial = user?.name?.charAt(0).toUpperCase() ?? "?";

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Logo variant="header" />
        <nav className={styles.nav}>
          <span className={styles.navActive}>Buscar serviços</span>
          <span>Como funciona</span>
          <span>Seja um profissional</span>
        </nav>
        <div className={styles.headerActions}>
          <div className={styles.headerSearch}>
            <Search size={18} />
            <input type="search" placeholder="Buscar serviços..." />
          </div>
          <button type="button" className={styles.iconBtn} aria-label="Mensagens">
            <MessageCircle size={20} />
          </button>
          <button type="button" className={styles.iconBtn} aria-label="Notificações">
            <Bell size={20} />
          </button>
          <div className={styles.avatar} title={user?.name}>
            {initial}
          </div>
        </div>
      </header>

      <section className={styles.hero}>
        <Image
          src="/images/cadastro-hero.jpg"
          alt=""
          fill
          priority
          className={styles.heroImage}
          sizes="100vw"
        />
        <div className={styles.heroOverlay} />
        <div className={styles.heroContent}>
          <h1 className={styles.heroTitle}>Sua casa em boas mãos.</h1>
          <p className={styles.heroText}>
            Encontre os melhores profissionais para consertos, reformas e
            manutenção residencial com segurança e agilidade.
          </p>
          <form className={styles.heroSearch} onSubmit={(e) => e.preventDefault()}>
            <div className={styles.heroField}>
              <Search size={18} />
              <input type="text" placeholder="Qual serviço você precisa?" />
            </div>
            <div className={styles.heroField}>
              <input type="text" placeholder="CEP ou bairro" />
            </div>
            <button type="submit" className={styles.heroBtn}>
              Buscar
            </button>
          </form>
        </div>
      </section>

      <section className={styles.popular}>
        <h2 className={styles.sectionTitle}>Serviços populares</h2>
        <div className={styles.grid}>
          {services.map(({ label, icon: Icon }) => (
            <div key={label} className={styles.serviceCard}>
              <div className={styles.serviceIcon}>
                <Icon size={24} />
              </div>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.escrow}>
        <div className={styles.escrowIcon}>
          <Shield size={28} />
        </div>
        <div className={styles.escrowText}>
          <h3>Pagamento seguro em escrow</h3>
          <p>
            O seu dinheiro fica retido em segurança até que o serviço seja
            concluído e aprovado por você. Garantia de satisfação Quebra Galho.
          </p>
        </div>
        <button type="button" className={styles.escrowBtn}>
          Saiba mais
        </button>
      </section>

      <footer className={styles.footer}>
        <div>
          <p className={styles.footerBrand}>QUEBRAGALHO</p>
          <p className={styles.footerCopy}>
            © 2026 Quebra Galho. Padrão profissional para cada lar.
          </p>
        </div>
        <div>
          <p className={styles.footerHeading}>Links</p>
          <Link href="#">Sobre nós</Link>
          <Link href="#">Informações de segurança</Link>
          <Link href="#">Termos de uso</Link>
        </div>
        <div>
          <p className={styles.footerHeading}>Suporte</p>
          <Link href="#">Política de privacidade</Link>
          <Link href="mailto:suporte@quebragalho.com">Central de ajuda</Link>
          <button type="button" className={styles.logout} onClick={handleLogout}>
            Sair
          </button>
        </div>
      </footer>
    </div>
  );
}
