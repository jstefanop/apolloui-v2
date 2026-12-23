import moment from 'moment';
import 'moment/locale/it';
import 'moment/locale/de';
import 'moment/locale/es';
import 'moment/locale/fr';
import 'moment/locale/nl';
import 'moment/locale/ja';

// Each locale import sets Moment's global default until the router is ready.
moment.locale('en');

export const setMomentLocale = (locale) => {
  moment.locale(moment.locales().includes(locale) ? locale : 'en');
};

// Export moment instance
export default moment;
