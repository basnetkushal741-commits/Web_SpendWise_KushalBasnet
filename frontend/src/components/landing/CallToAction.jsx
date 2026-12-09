import { Link } from "react-router-dom";
import Container from "../layout/Container";
import Button from "../ui/Button";

export default function CallToAction() {
  return (
    <section className="pb-16 sm:pb-24">
      <Container>
        <div className="rounded-[32px] bg-brand-500 px-6 py-14 text-center text-white sm:p-[72px]">
          <h2 className="mb-3.5 text-3xl leading-[normal] font-extrabold sm:text-[40px]">
            Ready to spend smarter?
          </h2>
          <p className="mb-[30px] text-lg leading-[normal] text-emerald-50">
            Join thousands who track every expense with SpendWise.
          </p>
          <Button as={Link} to="/register" variant="light">
            Get SpendWise free
          </Button>
        </div>
      </Container>
    </section>
  );
}
