import { useEffect, useMemo, useState } from 'react';
import { IntlProvider } from 'react-intl';
import { useRouter } from 'next/router';
import { ChakraProvider } from '@chakra-ui/react';
import { AnimatePresence } from 'framer-motion';
import { Provider } from 'react-redux';
import { ApolloProvider } from '@apollo/client';
import { useApollo } from '../lib/apolloClient';
import { SessionProvider } from 'next-auth/react';
import { setMomentLocale } from '../lib/moment';

import '../assets/css/App.css';
import 'animate.css';
import theme from '../theme/theme';

import wrapper from '../redux/store';
import AuthLayout from '../components/layouts/Auth';
import DefaultLayout from '../components/layouts/Default';
import DocumentTitle from '../components/UI/DocumentTitle';
import GlobalFeedback from '../components/UI/GlobalFeedback';
import ProtectedRoutes from '../components/ProtectedRoutes';
import illustration from '../assets/img/networking_banner.png';
import { flattenMessages } from '../lib/utils';
import { DeviceConfigProvider } from '../contexts/DeviceConfigContext';

import locales from '../locales';
import Error from 'next/error';

// react-intl throws on a message tag with no handler, so every tag the locales
// use needs one here.
const richTextElements = {
  strong: (chunks) => <strong>{chunks}</strong>,
};

function App({ Component, pageProps: { session, ...pageProps }, ...rest }) {
  const { store, props } = wrapper.useWrappedStore(rest);
  const router = useRouter();
  const [asPath, setAsPath] = useState(false);
  const apolloClient = useApollo(pageProps);

  const locale = router.locale || 'en';
  const defaultLocale = router.defaultLocale;
  const messages = useMemo(
    () => flattenMessages((locales[locale] || locales.en).messages),
    [locale]
  );

  useEffect(() => {
    if (router.isReady) setAsPath(router.asPath);
  }, [router]);

  // Set moment.js locale when app locale changes
  useEffect(() => {
    setMomentLocale(locale);
  }, [locale]);

  return (
    <SessionProvider session={session}>
      <ChakraProvider theme={theme}>
        <ApolloProvider client={apolloClient}>
          <Provider store={store}>
            <IntlProvider
              locale={locale}
              defaultLocale={defaultLocale}
              messages={messages}
              defaultRichTextElements={richTextElements}
              onError={(err) => {
                if (err.code === 'MISSING_TRANSLATION') {
                  console.warn('Missing translation:', err.message);
                  return;
                }
                throw err;
              }}
            >
              <DocumentTitle />
              <GlobalFeedback />
              <DeviceConfigProvider>
                <ProtectedRoutes router={router}>
                  <AnimatePresence mode='wait' initial={false}>
                    {(router.pathname === '/signin' || router.pathname === '/setup') ? (
                      <AuthLayout
                        illustrationBackground={illustration.src}
                        image={illustration.src}
                        asPath={asPath}
                      >
                        <Component {...pageProps} />
                      </AuthLayout>
                    ) : router.route === '/404' ? (
                      <Error statusCode={404} />
                    ) : (
                      <DefaultLayout
                        asPath={asPath}
                      >
                        <Component {...pageProps} />
                      </DefaultLayout>
                    )}
                  </AnimatePresence>
                </ProtectedRoutes>
              </DeviceConfigProvider>
            </IntlProvider>
          </Provider>
        </ApolloProvider>
      </ChakraProvider>
    </SessionProvider>
  );
}

export default App;
