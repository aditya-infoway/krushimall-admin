// Import Dependencies
import { Link } from "react-router";
import { CSSProperties } from "react";

// Local Imports
import ReviewIllustration from "@/assets/illustrations/review.svg?react";
import { Button } from "@/components/ui";
import { useThemeContext } from "@/app/contexts/theme/context";

// ----------------------------------------------------------------------

interface UnderReviewProps {
  // Submit ke baad kis page par jana hai (list page ka route yahan do)
  listPath?: string;
}

export function UnderReview({ listPath = "/" }: UnderReviewProps) {
  const theme = useThemeContext();

  return (
    <div className="h-full text-center">
      <ReviewIllustration
        className="mx-auto h-auto w-56 sm:w-64"
        style={
          {
            "--primary": theme.primaryColorScheme[600],
            "--darker": theme.darkColorScheme[600],
          } as CSSProperties
        }
      />
      <p className="dark:text-dark-50 mt-6 pt-4 text-xl font-semibold text-gray-800">
        Implement variant submitted successfully
      </p>
      <p className="mx-auto mt-2 max-w-(--breakpoint-lg) text-balance sm:px-5">
        Your implement website variant has been saved. It will appear in the
        website variant list shortly. If you face any issue, please contact us
        at support@krushimall.com.
      </p>
      <Button
        color="primary"
        className="mt-8 w-full px-10 sm:w-auto"
        to={listPath}
        component={Link}
      >
        Back to List
      </Button>
    </div>
  );
}