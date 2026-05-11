import Logo from './Logo';
// import Morphing from './Morphing';


const Footer = () => {
  return (
    <>
      {/*<Morphing />*/}
      <div className="max-w-2xl mx-auto px-4 py-8">
        <Logo color={'#ff8700'} textColor={''} />
        <div className="copyright">@copyright {new Date().getFullYear()}</div>
      </div>
    </>
  );
};
export default Footer;
