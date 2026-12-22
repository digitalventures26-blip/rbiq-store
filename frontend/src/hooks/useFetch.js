import { useEffect, useState } from 'react';
import api from '../services/api';

// API convention: { success, data, pagination?, message? }
// Pass null as the url to skip the request.
export default function useFetch(url) {
  const [state, setState] = useState({ data: null, meta: null, loading: Boolean(url), error: null });

  useEffect(() => {
    if (!url) {
      setState({ data: null, meta: null, loading: false, error: null });
      return undefined;
    }
    const controller = new AbortController();
    setState({ data: null, meta: null, loading: true, error: null });

    api
      .get(url, { signal: controller.signal })
      .then((res) =>
        setState({ data: res.data.data, meta: res.data.pagination || null, loading: false, error: null })
      )
      .catch((err) => {
        if (err.code === 'ERR_CANCELED') return;
        setState({
          data: null,
          meta: null,
          loading: false,
          error: err.response?.data?.message || 'Could not load data. Please try again.',
        });
      });

    return () => controller.abort();
  }, [url]);

  return state;
}