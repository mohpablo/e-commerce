export type AdminTableQuery = {
  page: number;
  q: string;
  status: string;
  sort: string;
  customerId: string;
  orderId: string;
};

export type AdminTableRepositoryQuery = AdminTableQuery & { pageSize: number };
