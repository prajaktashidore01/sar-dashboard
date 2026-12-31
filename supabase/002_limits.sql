-- Input limits enforced by the database, whatever the client sends
alter table enquiries
  add constraint enquiry_lengths check (
    char_length(trim(customer)) between 1 and 120 and char_length(trim(contact)) between 1 and 120 and
    char_length(trim(origin)) between 1 and 60 and char_length(trim(destination)) between 1 and 60 and
    char_length(trim(volume)) between 1 and 40) not valid;
