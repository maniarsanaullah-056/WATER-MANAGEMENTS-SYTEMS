import DeliveriesPage from '../../screens/deliveries/DeliveriesPage';

export default async function Page({ searchParams }) {
  const query = await searchParams;
  const date = typeof query.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(query.date) ? query.date : '';
  const create = query.new === '1';
  return <DeliveriesPage key={date + ':' + create} initialDate={date} initialOpenCreate={create} />;
}
