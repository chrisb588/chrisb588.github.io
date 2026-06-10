function WelcomeSection() {
  return (
    <section className="flex flex-col justify-start px-24 mt-11 h-screen">
      <h6 className="">PORTFOLIO</h6>
      <h1 className="text-standout">Brillos</h1>
      <h3 className="text-heading">Christian</h3>
      <p className="w-1/2">
        A passionate Computer Science student and an aspiring software
        developer. I aim to ship and maintain robust and secure software five
        years from now.
      </p>
      <div className="flex">
        <button>Timeline</button>
        <button>Projects</button>
        <button>Contact</button>
      </div>
    </section>
  );
}

export default WelcomeSection;
