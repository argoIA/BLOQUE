export const pathTo = (businessId: string, id: string) => ({
  businessId: encodeURIComponent(businessId),
  id: encodeURIComponent(id),
});
