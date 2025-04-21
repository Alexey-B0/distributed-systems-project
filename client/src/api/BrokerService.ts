import API from './api';
import Link from '../interfaces/Link';
import ShopItem from '../interfaces/ShopItem';
import User from '../interfaces/User';
import { BrokerError } from '../errors/BrokerError';
import { parseAxiosError } from '../errors/parseAxiosError';

interface RootResource {
  _links: {
    [key: string]: Link;
  };
}

class BrokerService {
  private root: RootResource | null;

  constructor() {
    this.root = null;
  }
  private async fetchRoot(): Promise<RootResource | null> {
    try {
      if (this.root !== null) {
        return this.root;
      }
      const response = await API.get('');
      this.root = response.data;
      return this.root;
    } catch (error) {
      throw parseAxiosError(error, 'fetchRoot');
    }
  }

  private async followLink(
    link: Link,
    method: 'get' | 'post' = 'get',
    data?: User | ShopItem[]
  ) {
    try {
      const url = link.href;
      if (method === 'get') {
        return await API.get(url);
      } else if (method === 'post' && data) {
        return await API.post(url, data);
      }
    } catch (error) {
      throw parseAxiosError(error, 'followLink');
    }
  }

  public async getAll() {
    try {
      const root = await this.fetchRoot();
      const browseLink = root?._links['browseItems'];

      if (!browseLink) {
        throw new BrokerError(
          'Browse items link not found',
          undefined,
          'fetchRoot'
        );
      }

      const response = await this.followLink(browseLink);
      return response?.data._embedded.shopItemList as ShopItem[];
    } catch (error) {
      throw parseAxiosError(error, 'getAll');
    }
  }

  public async purchaseItems(items: ShopItem[]) {
    try {
      const root = await this.fetchRoot();
      const purchaseLink = root?._links['purchase'];

      if (!purchaseLink) {
        throw new BrokerError(
          'Purchase link not found',
          undefined,
          'fetchRoot'
        );
      }

      return await this.followLink(purchaseLink, 'post', items);
    } catch (error) {
      throw parseAxiosError(error, 'purchaseItems');
    }
  }

  public async getItem(itemId: number) {
    try {
      const root = await this.fetchRoot();
      const getItemLink = root?._links['getItem'];

      if (!getItemLink) {
        throw new BrokerError(
          'Get item link not found',
          undefined,
          'fetchRoot'
        );
      }

      const urlWithItemId = getItemLink.href.replace(
        '{itemId}',
        itemId.toString()
      );
      const response = await API.get(urlWithItemId);
      return response.data._embedded.shopItemList as ShopItem[];
    } catch (error) {
      throw parseAxiosError(error, 'getItem');
    }
  }

  public async addUser(user: User) {
    try {
      const root = await this.fetchRoot();
      const addUserLink = root?._links['addUser'];

      if (!addUserLink) {
        throw new BrokerError(
          'Add user link not found',
          undefined,
          'fetchRoot'
        );
      }

      return await this.followLink(addUserLink, 'post', user);
    } catch (error) {
      throw parseAxiosError(error, 'addUser');
    }
  }

  public async verifyUser(user: User) {
    try {
      const root = await this.fetchRoot();
      const verifyUserLink = root?._links['verifyUser'];

      if (!verifyUserLink) {
        throw new BrokerError(
          'Verify user link not found',
          undefined,
          'fetchRoot'
        );
      }

      return await this.followLink(verifyUserLink, 'post', user);
    } catch (error) {
      throw parseAxiosError(error, 'verifuUser');
    }
  }
}

export default new BrokerService();
