import api from "./api";

export const createCard = async (listId, cardData) => {
  const { data } = await api.post(
    `/cards/lists/${listId}`,
    cardData
  );
  return data;
};

export const updateCard = async (cardId, cardData) => {
  const { data } = await api.patch(`/cards/${cardId}`, cardData);
  return data;
};

export const deleteCard = async (cardId) => {
  const { data } = await api.delete(`/cards/${cardId}`);
  return data;
};

export const moveCard = async (cardId, destinationListId) => {
  const { data } = await api.patch(`/cards/${cardId}/move`, {
    destinationListId,
  });

  return data.card;
};