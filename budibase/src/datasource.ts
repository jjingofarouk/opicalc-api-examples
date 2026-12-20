type Config = { apiKey: string };
type ReadQuery = {
  operation: string;
  query?: string;
  slug?: string;
  drug1?: string;
  drug2?: string;
};

export default class OpiCalcDatasource {
  private readonly apiKey: string;
  constructor(config: Config) {
    this.apiKey = config.apiKey;
  }

  async read(query: ReadQuery): Promise<unknown> {
    if (!this.apiKey) throw new Error('An OpiCalc API key is required');
    const params = new URLSearchParams();
    let path: string;
    switch (query.operation) {
      case 'search_drugs':
        path = '/drugs/search';
        params.set('q', query.query || '');
        break;
      case 'get_drug':
        if (!query.slug || !/^[a-z0-9-]+$/i.test(query.slug)) throw new Error('Invalid drug slug');
        path = '/drugs/' + encodeURIComponent(query.slug);
        break;
      case 'check_interaction':
        path = '/drugs/interactions';
        params.set('drug1', query.drug1 || '');
        params.set('drug2', query.drug2 || '');
        break;
      case 'search_guidelines':
        path = '/guidelines';
        params.set('q', query.query || '');
        break;
      case 'list_calculators':
        path = '/calculators';
        params.set('q', query.query || '');
        params.set('computable_only', 'true');
        params.set('limit', '20');
        break;
      default:
        throw new Error('Unknown OpiCalc operation');
    }
    const url = new URL('https://www.opicalc.com/api/v1' + path);
    url.search = params.toString();
    const response = await fetch(url, {
      headers: { 'X-API-Key': this.apiKey, 'User-Agent': 'OpiCalc-Budibase/1.0.0' },
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error('OpiCalc returned HTTP ' + response.status);
    return response.json();
  }

  async create(): Promise<never> { throw new Error('Read-only datasource'); }
  async update(): Promise<never> { throw new Error('Read-only datasource'); }
  async delete(): Promise<never> { throw new Error('Read-only datasource'); }
}
