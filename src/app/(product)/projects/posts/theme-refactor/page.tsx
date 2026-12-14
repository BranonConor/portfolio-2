"use client";

import Content from "./theme-refactor.mdx";
import { useState } from "react";
import HeroStrip from "@/components/blog/HeroStrip";
import { PasswordForm } from "@/components/PasswordForm";

const Page = () => {
  const [hasPassword, setHasPassword] = useState(false);

  return hasPassword ? (
    <Content />
  ) : (
    <PasswordForm
      preview={
        <HeroStrip
          title="Rearchitecting Themes @ Smartsheet"
          subtitle="Building a more scalable theming architecture for design system consumers"
          date="June 2024"
          category="Design Systems"
        />
      }
      setHasPassword={setHasPassword}
    />
  );
};

export default Page;
