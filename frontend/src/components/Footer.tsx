import Logo from './Logo';
import Morphing from './Morphing';
import StarBackground from '@/components/StarBackground';
import Totop from '@/components/Totop';

const Footer = () => {
  return (
    <>
      <Morphing />
      <StarBackground />
      <div className="max-w-2xl mx-auto px-4 py-8">
        <Logo color={'#ff8700'} textColor={''}/>
        <div className="copyright">@copyright {new Date().getFullYear()}</div>
      </div>
      <Totop/>
    </>
  );
};
export default Footer;
