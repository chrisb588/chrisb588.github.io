function Footer() {
  return (
    <footer className="w-full border-t-secondary/50 border-t-2 py-4 px-8 md:px-24">
      <p className="text-secondary text-sm font-light">
        © {new Date().getFullYear()} Christian Brillos
      </p>
    </footer>
  );
}

export default Footer;
