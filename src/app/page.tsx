import { About } from '@/components/widgets/About/About';
import { Faq } from '@/components/widgets/Faq/Faq';
import { Format } from '@/components/widgets/Format/Format';
import { Hero } from '@/components/widgets/Hero/Hero';
import { Reviews } from '@/components/widgets/Reviews/Reviews';
import { Tasks } from '@/components/widgets/Tasks/Tasks';
import { getMainPageData } from '@/services/graphql/getters/getMainPageData';

export default async function Home() {
  const { homePage, dimples } = await getMainPageData();

  return (
    <>
      <Hero data={homePage.hero} />
      <Tasks data={homePage.tasks} />
      <About data={homePage.about} dimples={dimples} />
      <Reviews data={homePage.reviews} />
      <Format data={homePage.classesFormat} />
      <Faq data={homePage.faq} />
    </>
  );
}
