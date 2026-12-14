"use client";

import Content from "./toolbar.mdx";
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
          title="Toolbar Component @ Smartsheet"
          subtitle="Improving one of Smartsheet's most widely-used design system components"
          date="December 2024"
          category="Design Systems"
        />
      }
      setHasPassword={setHasPassword}
    />
  );
};

export default Page;
