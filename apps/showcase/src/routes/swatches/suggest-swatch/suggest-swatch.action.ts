import type { ActionFunctionArgs } from 'react-router';

export const action = async ({ request }: ActionFunctionArgs) => {
  const formData = await request.formData();

  return formData.has('isConsentGiven')
    ? { isSent: true }
    : {
        errors: {
          isConsentGiven: 'Accept the privacy policy to send the suggestion',
        },
        isSent: false,
      };
};
