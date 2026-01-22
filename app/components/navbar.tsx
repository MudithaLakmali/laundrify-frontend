import { Changa_One } from 'next/font/google';

const changaOne = Changa_One({
  subsets: ['latin'],
  weight: '400',
});

export default function Navbar() {
  return (
    <nav className={`${changaOne.className} absolute top-0 left-0 p-4 bg-transparent text-[#102D1F] font-bold text-xl`}>
      Laundrify
    </nav>
  );
}
